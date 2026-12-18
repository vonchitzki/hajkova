/* Marketa Hajkova site worker.
 *
 * Static files are served from the assets binding; only /api/form runs here.
 * It receives POSTs from the site's forms (multipart/form-data), drops spam and
 * emails the reply to TO_EMAIL through Lettr (https://lettr.com).
 *
 * Spam layers, cheapest first:
 *   1. Origin allow-list (ALLOWED_ORIGINS)
 *   2. Optional rate limit binding (RATE_LIMITER, per IP)
 *   3. Honeypot field "_hp" must be empty
 *   4. "_t" (ms timestamp when the form was shown) must be 3 s .. 1 day old
 *   5. Cloudflare Turnstile token verified server-side
 *
 * Bots that trip 3 or 4 get a fake 200 so they don't learn what failed.
 */

const MIN_FILL_MS = 3000;
const MAX_FILL_MS = 24 * 60 * 60 * 1000;
const MAX_FIELD = 5000;
const MAX_FIELDS = 30;
const FORMS = {
  bridal: 'Poptávka svatebních šatů',
  general: 'Zpráva z webu (kontakt)',
  home: 'Zpráva z webu (úvod)',
};
const META = new Set(['_hp', '_t', '_form', '_page', 'cf-turnstile-response', 'Souhlas']);

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/form') {
      return env.ASSETS ? env.ASSETS.fetch(request) : new Response('Not found', { status: 404 });
    }
    const origin = request.headers.get('Origin') || '';
    const allowed = (env.ALLOWED_ORIGINS || '').split(',').map((s) => s.trim()).filter(Boolean);
    const okOrigin = allowed.includes(origin);
    const cors = okOrigin
      ? { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Methods': 'POST, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, Accept', 'Access-Control-Max-Age': '86400', Vary: 'Origin' }
      : { Vary: 'Origin' };
    const reply = (status, body) =>
      new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json', ...cors } });

    if (request.method === 'OPTIONS') return new Response(null, { status: okOrigin ? 204 : 403, headers: cors });
    if (request.method !== 'POST') return reply(405, { ok: false, error: 'method' });
    if (!okOrigin) return reply(403, { ok: false, error: 'origin' });

    const ip = request.headers.get('CF-Connecting-IP') || '';
    if (env.RATE_LIMITER) {
      const { success } = await env.RATE_LIMITER.limit({ key: ip || 'unknown' });
      if (!success) return reply(429, { ok: false, error: 'rate' });
    }

    const len = Number(request.headers.get('Content-Length') || 0);
    if (len > 64 * 1024) return reply(413, { ok: false, error: 'size' });

    let data;
    try {
      data = await request.formData();
    } catch {
      return reply(400, { ok: false, error: 'body' });
    }

    // honeypot + timing: silently accept and drop
    const hp = String(data.get('_hp') || '');
    const shown = Number(data.get('_t') || 0);
    const age = Date.now() - shown;
    if (hp || !shown || age < MIN_FILL_MS || age > MAX_FILL_MS) return reply(200, { ok: true });

    // Turnstile
    const token = String(data.get('cf-turnstile-response') || '');
    if (!token) return reply(400, { ok: false, error: 'captcha' });
    const verify = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'POST',
      body: new URLSearchParams({ secret: env.TURNSTILE_SECRET || '', response: token, remoteip: ip }),
    }).then((r) => r.json()).catch(() => ({ success: false }));
    if (!verify.success) return reply(400, { ok: false, error: 'captcha' });

    const formId = String(data.get('_form') || '');
    if (!FORMS[formId]) return reply(400, { ok: false, error: 'form' });

    // collect visible fields
    const lines = [];
    let name = '';
    let email = '';
    let count = 0;
    for (const [key, raw] of data.entries()) {
      if (META.has(key) || typeof raw !== 'string') continue;
      let value = raw.replace(/\r\n?/g, '\n').trim();
      if (!value) continue;
      if (/^\d{4}-\d{2}-\d{2}$/.test(value)) value = value.split('-').reverse().map(Number).join('. ');
      if (++count > MAX_FIELDS || key.length > 100 || value.length > MAX_FIELD) return reply(400, { ok: false, error: 'field' });
      const k = oneLine(key);
      if (/jméno/i.test(k) && !name) name = oneLine(value).slice(0, 120);
      if (k === 'E-mail') email = value;
      lines.push(`${k}:\n${value}`);
    }
    if (!name || !lines.length) return reply(400, { ok: false, error: 'field' });
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[^\s@<>,;"]+$/.test(email)) return reply(400, { ok: false, error: 'email' });

    const page = oneLine(String(data.get('_page') || '')).slice(0, 300);
    const text = [
      ...lines,
      '—',
      `Formulář: ${FORMS[formId]}`,
      page && `Stránka: ${page}`,
      `Souhlas se zpracováním údajů: ${data.get('Souhlas') ? 'ano' : 'neuveden'}`,
      `Odesláno: ${new Date().toISOString()}`,
      `Odpovědí na tento e-mail píšete přímo odesílateli (${email}).`,
    ].filter(Boolean).join('\n\n');

    const res = await fetch('https://app.lettr.com/api/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${env.LETTR_API_KEY}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from: env.FROM_EMAIL,
        from_name: env.FROM_NAME,
        to: [env.TO_EMAIL],
        reply_to: email,
        reply_to_name: name,
        subject: `${FORMS[formId]} – ${name}`,
        text,
        tag: `form-${formId}`,
        options: { transactional: true, open_tracking: false, click_tracking: false },
      }),
    }).catch(() => null);
    if (!res || !res.ok) {
      console.error('lettr failed', res && res.status, res && (await res.text().catch(() => '')));
      return reply(502, { ok: false, error: 'send' });
    }
    return reply(200, { ok: true });
  },
};

function oneLine(s) {
  return s.replace(/[\r\n\t\u2028\u2029]+/g, ' ').trim();
}