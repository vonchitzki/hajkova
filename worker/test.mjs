// npm test (node worker/test.mjs) — exercises the worker with mocked Turnstile and Lettr.
import assert from 'node:assert/strict';
import worker from './src/index.js';

const ORIGIN = 'https://marketahajkova.com';
const env = {
  ALLOWED_ORIGINS: 'https://marketahajkova.com,https://www.marketahajkova.com,https://vonchitzki.github.io',
  TO_EMAIL: 'yuri+hajkova@ninjabot.cz',
  FROM_EMAIL: 'hi@marketahajkova.com',
  FROM_NAME: 'Web',
  LETTR_API_KEY: 'lttr_test',
  TURNSTILE_SECRET: 'secret',
};

let sent = [];
let captchaOk = true;
let sendStatus = 200;
globalThis.fetch = async (url, init) => {
  if (String(url).includes('turnstile')) {
    assert.equal(init.body.get('secret'), 'secret');
    return new Response(JSON.stringify({ success: captchaOk && init.body.get('response') === 'tok' }));
  }
  if (String(url) === 'https://app.lettr.com/api/emails') {
    assert.equal(init.headers.Authorization, 'Bearer lttr_test');
    sent.push(JSON.parse(init.body));
    return new Response('{}', { status: sendStatus });
  }
  throw new Error('unexpected fetch ' + url);
};

const form = (over = {}) => {
  const f = new FormData();
  const base = {
    'Jméno': 'Jana Nováková', 'E-mail': 'jana@example.cz', 'Datum svatby': '2027-06-12',
    'Představa o šatech': 'Dlouhé, krajka,\nbez rukávů', Souhlas: 'ano',
    _hp: '', _t: String(Date.now() - 20000), _form: 'bridal', _page: 'https://marketahajkova.com/kontakt.html',
    'cf-turnstile-response': 'tok', ...over,
  };
  for (const [k, v] of Object.entries(base)) if (v !== undefined) f.append(k, v);
  return f;
};
const post = (body, origin = ORIGIN, headers = {}) =>
  worker.fetch(new Request('https://marketahajkova.com/api/form', { method: 'POST', body, headers: { Origin: origin, ...headers } }), env);
const json = async (r) => [r.status, await r.json()];

// happy path
sent = [];
assert.deepEqual(await json(await post(form())), [200, { ok: true }]);
assert.equal(sent.length, 1);
assert.deepEqual(sent[0].to, ['yuri+hajkova@ninjabot.cz']);
assert.equal(sent[0].reply_to, 'jana@example.cz');
assert.equal(sent[0].from, 'hi@marketahajkova.com');
assert.deepEqual(sent[0].options, { transactional: true, open_tracking: false, click_tracking: false });
assert.equal(sent[0].subject, 'Poptávka svatebních šatů – Jana Nováková');
assert.match(sent[0].text, /Představa o šatech:\nDlouhé, krajka,\nbez rukávů/);
assert.doesNotMatch(sent[0].text, /cf-turnstile|_hp|_t:/);
console.log('--- example email ---\n' + sent[0].subject + '\n\n' + sent[0].text + '\n---');

// subject header injection is flattened
sent = [];
await post(form({ 'Jméno': 'Eve\r\nBcc: x@y.z', _form: 'general' }));
assert.equal(sent[0].subject, 'Zpráva z webu (kontakt) – Eve Bcc: x@y.z');

// honeypot / too fast / no timestamp: fake success, nothing sent
for (const over of [{ _hp: 'http://spam' }, { _t: String(Date.now()) }, { _t: undefined }]) {
  sent = [];
  assert.deepEqual(await json(await post(form(over))), [200, { ok: true }]);
  assert.equal(sent.length, 0, JSON.stringify(over));
}

// captcha missing / failing
sent = [];
assert.deepEqual(await json(await post(form({ 'cf-turnstile-response': undefined }))), [400, { ok: false, error: 'captcha' }]);
captchaOk = false;
assert.deepEqual(await json(await post(form())), [400, { ok: false, error: 'captcha' }]);
captchaOk = true;
assert.equal(sent.length, 0);

// bad origin, bad form id, bad email, GET
assert.equal((await post(form(), 'https://evil.example')).status, 403);
assert.deepEqual(await json(await post(form({ _form: 'x' }))), [400, { ok: false, error: 'form' }]);
assert.deepEqual(await json(await post(form({ 'E-mail': 'nope' }))), [400, { ok: false, error: 'email' }]);
assert.equal((await worker.fetch(new Request('https://marketahajkova.com/api/form'), env)).status, 405);

// CORS preflight
const pre = await worker.fetch(new Request('https://marketahajkova.com/api/form', { method: 'OPTIONS', headers: { Origin: ORIGIN } }), env);
assert.equal(pre.status, 204);
assert.equal(pre.headers.get('Access-Control-Allow-Origin'), ORIGIN);

// rate limit binding
const limited = await worker.fetch(new Request('https://marketahajkova.com/api/form', { method: 'POST', body: form(), headers: { Origin: ORIGIN } }), { ...env, RATE_LIMITER: { limit: async () => ({ success: false }) } });
assert.equal(limited.status, 429);

// provider failure surfaces as 502
sendStatus = 500;
const origErr = console.error; console.error = () => {};
assert.deepEqual(await json(await post(form())), [502, { ok: false, error: 'send' }]);
console.error = origErr;

// everything else goes to the static assets
const assetHit = await worker.fetch(new Request('https://marketahajkova.com/kontakt.html'), { ...env, ASSETS: { fetch: async (r) => new Response('asset ' + new URL(r.url).pathname) } });
assert.equal(await assetHit.text(), 'asset /kontakt.html');

console.log('all worker tests passed');