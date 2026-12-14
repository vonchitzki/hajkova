# Marketa Hajkova

Static site for the fashion designer Marketa Hajkova. The homepage is `index.html`: a self-contained page (inline CSS and JS, fonts from Google Fonts: Bebas Neue for the logotype, Pinyon Script for titles, Cormorant Garamond for text, Jost for labels) with no build step. Open it in a browser or serve the folder.

Homepage structure (hero, fonts, image mats and navigation modelled on alexandragrecco.com): a fixed monochrome triptych hero that the page slides over, a navigation bar (pages, logotype, Instagram icon) that starts at the bottom of the first screen and sticks to the top, with a full-screen script menu on mobile, Svatební and Kolekce plates, a "Media" logo strip, a horizontally scrolling gallery of press images directly under it, a contact form, and a footer.

The three exploratory options that led to this page are kept in `options/` (runway, lookbook, atelier) for reference and can be deleted.

## Pages and content

Pages: `index.html`, `svatebni.html` (Real brides), `kolekce.html` plus `kolekce-urban.html`, `kolekce-fragile-matter.html`, `kolekce-personal-record.html`, `kolekce-the-menu.html`, `o-mne.html`, `kontakt.html`. Shared styles and behaviour: `assets/site.css`, `assets/site.js`.

All texts and photographs come from the designer's Google Drive folder "Web" (2026-12-14) and are used as supplied. Photographs are resized copies in `assets/img/<page>/` at 900px and 1800px on the long edge (`name-900.jpg`, `name-1800.jpg`).

## Still to supply before launch

- **Logo**: the homepage text in Drive asks "LOGO??"; the name is still set in Bebas Neue.
- **Press logos**: the "Mentioned in" band typesets the nine outlet names until logo files exist.
- **Bridal subfolders** Styles, Shop and Rental are empty in Drive, so no pages were made for them.
- **Forms**: see "Form sender" below. Until `FORM_ENDPOINT` and `TURNSTILE_SITEKEY` are set in `assets/site.js`, the forms open the visitor's mail app with a pre-filled message to studiomarketahajkova@gmail.com.
- **Fonts**: the reference site's faces (ITC Kabel, Nicolas Cochin, Shelley Script) are commercial; the Google Fonts are free stand-ins.
- **Fragile Matter** photographs in Drive are only 495x774 px; larger files would look sharper.

## Form sender

All three forms (bridal intake and general enquiry on `kontakt.html`, the short form on `index.html`) POST to a Cloudflare Worker in `worker/`, which emails each reply to **yuri+hajkova@ninjabot.cz** through [Resend](https://resend.com). The email's Reply-To is the visitor's address, so replying answers them directly.

Spam protection, in order: origin allow-list, per-IP rate limit (5/min), a hidden honeypot field, a minimum fill time of 3 s, and [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) verified on the server. Turnstile runs in `interaction-only` mode, so most visitors never see a challenge. Bots caught by the honeypot or timing get a fake success.

Setup (once):

1. **Domain → GitHub Pages** (marketahajkova.com is at Namecheap, currently parked). In Namecheap → Advanced DNS, remove the parking records and add:
   | Type | Host | Value |
   |---|---|---|
   | A | @ | 185.199.108.153 |
   | A | @ | 185.199.109.153 |
   | A | @ | 185.199.110.153 |
   | A | @ | 185.199.111.153 |
   | AAAA | @ | 2606:50c0:8000::153 (and 8001, 8002, 8003) |
   | CNAME | www | vonchitzki.github.io. |

   Once those resolve, set the custom domain in repo Settings → Pages to `marketahajkova.com` and tick "Enforce HTTPS". Don't set it earlier: GitHub would start redirecting the preview URL to a domain that doesn't serve the site yet. The existing Namecheap email-forwarding MX records can stay.
2. **Resend**: add the domain `marketahajkova.com` and add the DNS records Resend shows (DKIM TXT `resend._domainkey`, plus MX and SPF TXT on the `send` subdomain) in Namecheap; they don't touch the root MX used for forwarding. Create an API key. `FROM_EMAIL` in `worker/wrangler.toml` is `formulare@marketahajkova.com`; it must stay on a verified domain.
3. **Turnstile**: in the Cloudflare dashboard add a widget with hostnames `marketahajkova.com`, `www.marketahajkova.com` (and `vonchitzki.github.io` while previewing). Note the site key and secret key.
4. **Deploy the worker**:
   ```sh
   cd worker
   npx wrangler login
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler deploy
   ```
   It runs at `https://hajkova-forms.<account>.workers.dev`. The domain is not on Cloudflare DNS, so a `forms.marketahajkova.com` route would need the nameservers moved to Cloudflare; workers.dev works fine without that.
5. **Point the site at it**: in `assets/site.js` set `FORM_ENDPOINT` to the worker URL and `TURNSTILE_SITEKEY` to the site key.
6. After the domain is live, drop `https://vonchitzki.github.io` from `ALLOWED_ORIGINS` and the Turnstile widget, and redeploy the worker.

Tests: `cd worker && npm test` (mocks Turnstile and Resend).