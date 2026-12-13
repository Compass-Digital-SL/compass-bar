# VERDIGRIS · Compass Digital concept

A 3D scroll-story landing page for **VERDIGRIS**, a fictional basement cocktail bar in Colombo. It is
a Compass Digital portfolio concept, not a real venue.

Live: https://compass-bar.vercel.app/

## Run locally
Static files, no build step.

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173/.

## Test
```bash
npm test
```

## Files
- `index.html`: all content, readable with JavaScript off
- `style.css`: layout, ticket, overlay menu, 3D-mode rules under `.has3d`
- `script.js`: `CONFIG` (contacts), overlay menu, ticket form, the three.js scene; `boot()` runs last
- `DESIGN.md`: palette, type, story, nav and form
- `CREDITS.md`: photos, libraries and fonts
- `PROJECT-HANDOVER.md`: what to replace before a real launch

To export a new poster still, open the page with `?poster` in the URL on a WebGL device; it
downloads `scene-poster.webp`.
