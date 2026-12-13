# Project handover: VERDIGRIS (compass-bar)

VERDIGRIS is a fictional concept. Everything a real client would supply is listed here.

## Replace before a real launch
- Contacts: `CONFIG` at the top of `script.js` (WhatsApp, phone, email, address). They currently reach
  Compass Digital. The same values appear in `index.html` under `data-config` for no-JS readers.
- Brand name and wordmark: `index.html` (title, h1, footer), `script.js` (`CONFIG.brand`, hero plane),
  `assets/og.jpg`, `assets/favicon.svg`.
- Drink list: `index.html` `<ol class="drinks" data-sample>` (sample names and descriptions, no prices).
  The 3D planes read from this list.
- Room details: `index.html` chapter 02 (seat counts are concept details).
- Photographs: `index.html` and `PHOTOS` in `script.js` use Unsplash stock photos (see CREDITS.md).
  Replace with the real bar, team and drinks.
- Opening nights and arrival times: `index.html` `#gTime` options.
- Domain: canonical, `og:url`, `og:image`, `robots.txt` and `sitemap.xml` use
  `https://compass-bar.vercel.app/`.
- Legal: any licensing notice or drinking-age wording the venue needs.
