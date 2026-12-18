# Marketa Hajkova

Static site for the fashion designer Marketa Hajkova. The homepage is `index.html`: a self-contained page (inline CSS and JS, fonts from Google Fonts: Bebas Neue for the logotype, Pinyon Script for titles, Cormorant Garamond for text, Jost for labels) with no build step. Locally: `npm install && npm run dev` (Wrangler serves the site and the form endpoint at http://localhost:8787).

Homepage structure (hero, fonts, image mats and navigation modelled on alexandragrecco.com): a fixed monochrome triptych hero that the page slides over, a navigation bar (pages, logotype, Instagram icon) that starts at the bottom of the first screen and sticks to the top, with a full-screen script menu on mobile, Svatební and Kolekce plates, a "Media" logo strip, a horizontally scrolling gallery of press images directly under it, a contact form, and a footer.

The three exploratory options that led to this page are kept in `options/` (runway, lookbook, atelier) for reference and can be deleted.

## Pages and content

Pages: `index.html`, `svatebni.html` (Real brides), `kolekce.html` plus `kolekce-urban.html`, `kolekce-fragile-matter.html`, `kolekce-personal-record.html`, `kolekce-the-menu.html`, `o-mne.html`, `kontakt.html`. Shared styles and behaviour: `assets/site.css`, `assets/site.js`.

All texts and photographs come from the designer's Google Drive folder "Web" (2026-12-14) and are used as supplied. Photographs are resized copies in `assets/img/<page>/` at 900px and 1800px on the long edge (`name-900.jpg`, `name-1800.jpg`).

## Still to supply before launch

- **Logo**: the homepage text in Drive asks "LOGO??"; the name is still set in Bebas Neue.
- **Press logos**: `assets/press/` holds the official logos taken from each magazine's own website (Vogue CS, Dolcevita, Harper's Bazaar CZ, Elle CZ, Cosmopolitan CZ, Marianne, Blumenhaus, Luxury Guide). Grade has no logo online (grademagazine.com forwards to Instagram), so its name is typeset until a logo file is supplied. Logos render black via CSS; per-logo height is tuned in the `MEDIA` list.
- **Bridal subfolders** Styles, Shop and Rental are empty in Drive, so no pages were made for them.
- **Forms**: see "Form sender" below. Until `TURNSTILE_SITEKEY` is set in `assets/site.js`, the forms open the visitor's mail app with a pre-filled message to studiomarketahajkova@gmail.com.
- **Fonts**: the reference site's faces (ITC Kabel, Nicolas Cochin, Shelley Script) are commercial; the Google Fonts are free stand-ins.
- **Fragile Matter** photographs in Drive are only 495x774 px; larger files would look sharper.

## Hosting

The site runs on **Cloudflare Workers** at https://marketahajkova.com (`www.` redirects to the apex). One Worker, `marketahajkova` (`wrangler.toml`), serves the static files from `_site/` and handles `/api/form`; only that path runs code, every other request is a static-asset hit.

- `scripts/stage.sh` copies the public files (`*.html`, `assets/`) into `_site/` and writes `_headers` (security headers, image caching). `options/`, `DESIGN.md` etc. are not published.
- URLs are clean: `/kontakt` serves `kontakt.html`, and `/kontakt.html` redirects there. Internal links use the clean form.
- **Deploy**: every push to `main` runs `.github/workflows/deploy.yml` (tests, then `wrangler deploy`). Repo secrets: `CLOUDFLARE_API_TOKEN`, `CLOUDFLARE_ACCOUNT_ID`. Manual: `npm run deploy`.
- **DNS** for marketahajkova.com is on Cloudflare (the domain stays registered at Namecheap with Cloudflare's nameservers). Mail to the domain is forwarded with Cloudflare Email Routing.

## Form sender

All three forms (bridal intake and general enquiry on `/kontakt`, the short form on the homepage) POST to `/api/form` (`worker/src/index.js`), which emails each reply to **yuri+hajkova@ninjabot.cz** through [Lettr](https://lettr.com) from `hi@marketahajkova.com`. The email's Reply-To is the visitor's address, so replying answers them directly.

Spam protection, in order: origin allow-list, per-IP rate limit (5/min), a hidden honeypot field, a minimum fill time of 3 s, and [Cloudflare Turnstile](https://www.cloudflare.com/products/turnstile/) verified on the server. Turnstile runs in `interaction-only` mode, so most visitors never see a challenge. Bots caught by the honeypot or timing get a fake success.

Config: `TO_EMAIL`, `FROM_EMAIL`, `ALLOWED_ORIGINS` in `wrangler.toml`; secrets `LETTR_API_KEY` and `TURNSTILE_SECRET` via `npx wrangler secret put`; the Turnstile site key in `assets/site.js` (`TURNSTILE_SITEKEY`). The sending domain must stay verified in Lettr (its DKIM/SPF/DMARC records live on Cloudflare DNS, DNS-only). Open and click tracking are off: the emails are plain text.

Tests: `npm test` (mocks Turnstile and Lettr).