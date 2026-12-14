# Marketa Hajkova

Static site for the fashion designer Marketa Hajkova. The homepage is `index.html`: a self-contained page (inline CSS and JS, fonts from Google Fonts: Bebas Neue for the logotype, Pinyon Script for titles, Cormorant Garamond for text, Jost for labels) with no build step. Open it in a browser or serve the folder.

Homepage structure (hero, fonts, image mats and navigation modelled on alexandragrecco.com): a fixed monochrome triptych hero that the page slides over, a navigation bar (pages, logotype, Instagram icon) that starts at the bottom of the first screen and sticks to the top, with a full-screen script menu on mobile, Svatební and Kolekce plates, a "Media" logo strip, a horizontally scrolling gallery of press images directly under it, a contact form, and a footer.

The three exploratory options that led to this page are kept in `options/` (runway, lookbook, atelier) for reference and can be deleted.

## Pages and content

Pages: `index.html`, `svatebni.html` (Real brides), `kolekce.html` plus `kolekce-urban.html`, `kolekce-fragile-matter.html`, `kolekce-personal-record.html`, `kolekce-the-menu.html`, `o-mne.html`, `kontakt.html`. Shared styles and behaviour: `assets/site.css`, `assets/site.js`.

All texts and photographs come from the designer's Google Drive folder "Web" (2026-12-14) and are used as supplied. Photographs are resized copies in `assets/img/<page>/` at 900px and 1800px on the long edge (`name-900.jpg`, `name-1800.jpg`).

## Still to supply before launch

- **Logo**: the homepage text in Drive asks "LOGO??"; the name is still set in Bebas Neue.
- **Press logos**: `assets/press/` holds the official logos taken from each magazine's own website (Vogue CS, Dolcevita, Harper's Bazaar CZ, Elle CZ, Cosmopolitan CZ, Marianne, Blumenhaus, Luxury Guide). Grade has no logo online (grademagazine.com forwards to Instagram), so its name is typeset until a logo file is supplied. Logos render black via CSS; per-logo height is tuned in the `MEDIA` list.
- **Bridal subfolders** Styles, Shop and Rental are empty in Drive, so no pages were made for them.
- **Forms**: the contact page has a bridal intake form and a general form (the homepage has a short form too). Without a backend they validate in the browser and open the visitor's mail app with a pre-filled message to studiomarketahajkova@gmail.com. To use a form service (Formspree, Netlify Forms, …), add `data-endpoint="<url>"` to the `<form>` and the script will POST there instead.
- **Fonts**: the reference site's faces (ITC Kabel, Nicolas Cochin, Shelley Script) are commercial; the Google Fonts are free stand-ins.
- **Fragile Matter** photographs in Drive are only 495x774 px; larger files would look sharper.
