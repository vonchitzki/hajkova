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

1. **Resend**: add and verify the `ninjabot.cz` sending domain (DNS records), create an API key. `FROM_EMAIL` in `worker/wrangler.toml` must use that domain.
2. **Turnstile**: in the Cloudflare dashboard add a widget for the site's hostname(s) (`vonchitzki.github.io`, later the custom domain). Note the site key and secret key.
3. **Deploy the worker**:
   ```sh
   cd worker
   npx wrangler login
   npx wrangler secret put RESEND_API_KEY
   npx wrangler secret put TURNSTILE_SECRET
   npx wrangler deploy
   ```
4. **Point the site at it**: in `assets/site.js` set `FORM_ENDPOINT` to the worker URL and `TURNSTILE_SITEKEY` to the site key. When the site moves to its own domain, add that origin to `ALLOWED_ORIGINS` in `wrangler.toml` and to the Turnstile widget.

Tests: `cd worker && npm test` (mocks Turnstile and Resend).
