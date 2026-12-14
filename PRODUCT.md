# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

static HTML/CSS (user's choice, 2026-10-27). Three self-contained homepage options, no build step, hand-off ready for any developer or site builder later.

## Users

Primary: brides-to-be and women commissioning a made-to-measure or ready-to-wear piece from a Czech fashion designer. They arrive from Instagram, a referral, or a magazine mention, usually on a phone, and are deciding whether to write to the designer. Secondary: stylists, editors, and press checking the designer's work and credentials.

## Product Purpose

The site is the designer's public home: it shows the work (bridal and collections), establishes credibility (press features), and turns interest into a conversation through the contact form. Success is a qualified enquiry sent from the homepage or the Contact page.

## Positioning

One named designer, Marketa Hajkova, whose own name is the brand; made-to-measure bridal and seasonal collections from a single atelier rather than a label or a shop. The work is the argument; the site must recede behind the photography.

## Operating Context

Site pages: Homepage (index.html), Bridal (svatebni.html), Collections (kolekce.html) with one subpage per collection (kolekce-<slug>.html), About (o-mne.html), Contact (kontakt.html). Navigation carries the page links, the logotype "Marketa Hajkova", and an Instagram link rendered as an icon. The homepage sections in order: hero with background image and the name overlay; Bridal teaser (short description and image); Collections teaser (short description and image); carousel of media logos the designer was featured in; horizontally scrollable image gallery with arrows; contact form; footer.

## Capabilities and Constraints

- Copy language: Czech first (user's choice, 2026-10-27), with structure ready for an English version later (`lang` attribute, no text baked into images, labels centralized).
- Palette is pinned by the user: white, black, beige, grey only. No accent color.
- Visual register pinned by the user: minimalist, clean, nothing that reads as generated. References the user prefers: hanavaltova.com and nature-store-1.webflow.io.
- Contact page carries a bridal intake form (contact details, wedding date and place, the dress idea, inspiration link, how they found her, consent) and a general enquiry form; no backend yet, so submit opens a pre-filled e-mail (data-endpoint switches to a form service).
- Gallery: horizontal scroll with previous/next arrows, must also work by touch and keyboard.
- Media carousel: logos only, no claims text.

## Brand Commitments

- Name and logotype: "Marketa Hajkova" (set in the site's type; no logo file exists yet).
- Instagram is the one social channel shown: @hajkovamarketa (https://www.instagram.com/hajkovamarketa/).
- User-pinned references and palette above are binding.

## Evidence on Hand

- Real content delivered 2026-12-14 in the designer's Google Drive folder "Web" (Homepage, Bridal/Real brides, Collections: Urban 2026, Fragile Matter 2025, Personal Record 2024, The Menu 2023, About, Contact, Press). Texts are used verbatim (Czech and English as supplied); photographs live in `assets/img/`. Press list ("Mentioned in"): Vogue Czechoslovakia, Dolce Vita, Harper's Bazaar, Elle, Cosmopolitan, Marianne, Blumenhaus, Luxury Guide, Grade; official logos in `assets/press/` except Grade (typeset until supplied). Contact: studiomarketahajkova@gmail.com, Melantrichova 970/17, Prague.
- Still missing: logo file, press logo files content for the empty Bridal subfolders (Styles, Shop, Rental).
- No testimonials, prices, or client names exist; none may be invented.

## Product Principles

- The photograph is the content; chrome stays nearly invisible.
- One typographic voice per option, used with discipline; hierarchy from size and spacing, not ornament.
- Every section exists because the user listed it; nothing is added for decoration.
- Mobile is the first reading context (Instagram referrals), desktop the editorial one.
- Honest placeholders: everything synthetic is listed for replacement, never presented as fact.

## Accessibility & Inclusion

Czech diacritics must render in every chosen face (latin-ext coverage). Gallery and carousel must be operable by keyboard and respect reduced-motion preferences. Form fields carry visible labels.
