# VERDIGRIS design

## Brand
- **Name:** VERDIGRIS, the teal patina copper grows with age. A fictional basement cocktail bar in
  Colombo, a Compass Digital portfolio concept.
- **Product:** a small late-night cocktail bar for adults; guests ask for a place on the guest list.
- **World:** the menu's own words hang in a dark teal room. You walk down twelve steps, through the
  words, into the back bar, to one glass being poured.

## Colour
| Token | Value | Use |
|---|---|---|
| ground | `#06201F` | page and 3D clear colour, fog |
| deep | `#041716` | overlay, find-us, footer |
| raised | `#0C2E2C` | fields, panels |
| hair | `#1E4A46` | lines |
| text / text-2 / text-3 | `#EAF2EE` / `#A9C7C0` / `#7FA39B` | copy |
| copper (one accent) | `#D9824A`, hover `#F0A877` | wordmark, buttons, progress ring, drink names |
| ticket card | `#E9D9C4` with ink `#2A1409` | the guest list ticket only |

## Type
- Display: **Limelight** 400 (art deco). Wordmark, headings, drink names, ticket name.
- Body: **Outfit** 400/500/600.
- Scale: `--step--1` to `--step-4` in style.css, fluid with `clamp()`.

## Scroll story (pattern 7, type through depth)
One fixed three.js canvas. Scroll moves the camera along −Z; key points tie section edges to depths.
1. **The door:** the VERDIGRIS wordmark floats in depth and slides in on load.
2. **The back bar:** drifting menu words (STIR, STRAIN, BITTER…) pass by; the camera flies into the
   back-bar photograph, framed in a copper line, and through it.
3. **The pour:** the camera holds on a refractive rocks glass (MeshPhysicalMaterial, transmission)
   in front of a pour photograph. Scrolling fills it; a stream pours, the ice lifts, the orange
   peel appears at the top. Drag sideways to turn the glass. A meter shows the percentage.
4. **The list:** six sample drinks as planes, left and right. A small sticky index highlights the
   one you are passing.
5. **Nights:** four photographs in depth with a caption pill for the nearest one.
6. **Guest list:** the scene dims behind the form.

## Navigation (no visible bar)
One round copper-ringed button in the top-right corner. Its ring fills with scroll progress. It opens
a full-screen overlay that grows from the button, with the seven chapters in huge Limelight type and
the current one in copper. Escape closes it; focus stays inside while it is open.

## Booking form: the guest list ticket
Fields on the left (name, night, arrival time, party size stepper, bar or table, optional note); a
paper ticket on the right fills in live as you type, with a random ticket number on the stub. "Tear
off my ticket" tears the stub away and shows "Send on WhatsApp" / "Send by email" links, prefilled
with the details, to Compass Digital. No payment, nothing confirmed.

## Fallback
No WebGL, very low-power devices or reduced motion: no canvas. The hero shows
`assets/img/scene-poster.webp` (a still of the words in depth), chapters stack as normal sections,
photos are shown in the page and, if motion is allowed, scroll zooms into each one.

## Difference from other Compass pages
Nav: full-screen overlay from a corner button (no bar). Form: ticket that tears into a summary.
Scroll: type through depth. Colours: teal night with copper (yacht uses brass; restaurant saffron,
cafe espresso, cakes berry, tea-spice green and cinnamon). Fonts not used on any other page.
