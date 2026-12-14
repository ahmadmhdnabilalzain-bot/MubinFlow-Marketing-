# mubinflow.ae hero lab, round two

Standalone Vite project. `npm i && npm run build && npm run preview`.
Routes `/en/` and `/ar/` (real RTL, Gulf MSA, Western digits).

## What it is
- A ring of eight products around a shared core, travelled by scroll.
  Live: Marketing ("Start"), Insurance Brokers ("Book a demo").
  Soon: Projects, Legal, F&B, Events, Facilities, Factories.
- LEDGER 4is: soon products keep a ghost object and a name with a
  "Coming soon" chip. No text, CTA, link, click, hover or chapter;
  one wide pass on the tour, names only.
- three.js (lazy chunk), Lenis plus own scroll mapping. No GSAP.
- PBR gold (metalness 1, roughness 0.24), RoomEnvironment, bloom,
  mirrored floor, grid fading into fog, arc camera path.
- Poster is a rendered WebP of the scene (4 variants), fetched only
  when the canvas is not coming (reduced motion, weak GPU, failure,
  no JS). `?mode=3d` forces 3D on software GL, `?mode=poster` forces
  the poster, `?q=low|mid|high` sets quality.
- Desktop reserves a text column; the scene never sits under type.
  Phones: copy and both CTAs first, scene beneath.

## Round three changes
- Poster moved into the fixed stage, so on the fallback path the
  rendered still fills the scene area at every scroll position.
- Phone and desktop spacers cut (phone panels 46svh, soon 40svh).
- Insurance card carries a framed, real screen of the broker claims
  desk (platform repo demo data, banner "fictional data" kept in the
  caption). Pointer tilt and focus reveal it.
- Hover, focus-visible and pressed states on buttons
  (`shots/state-*.png`).
- Type signature: oversized "Mubin" + light italic gold "Flow" in the
  closing panel (Latin wordmark in both languages).
- Canvas edge fades into the text column (seam gone).
- Footer shows the licence line from the mubinflow.ae source.

## Numbers (phone profile, 4x CPU, Slow 4G, software GL)
| page | LCP | CLS |
|---|---|---|
| en default (poster) | 1452 ms (h1) | 0 |
| en 3d | 1480 ms (h1) | 0 |
| ar default | 1308 ms (p.lead) | 0.0006 |
| ar 3d | 1712 ms (p.lead) | 0.0005 |
One earlier run gave 2484 ms for en default (shared CPU noise).
Overflow check (`shots/overflow.txt`): 52 PASS, 0 FAIL at 8 widths,
both languages. Lines within 80. Arabic scripts CLEAN.

## Shots
Stills at 8 widths x 2 languages, poster fallbacks, state shots, and
six 10 s tours: `tour-poster-{1440,375,ar-375}` (default path) and
`tour-scene-{1440,375,ar-375}` (`?mode=3d`).

## Weak points (honest)
- No Marketing product screen: apps/web cannot run here (no deps,
  no database) and the repo holds only invented mock screens.
- The poster still shows a "Factories" label clipped at its left edge.
- Poster path on phones is static behind the cards.
- Software GL only; Lighthouse is not installed, so LCP and CLS come
  from my own measure script. No hardware frame rate.
- No side-by-side with showcase sites (capture tooling missing).
- Form sends nothing. Arabic unreviewed by a native editor.
  Insurance copy inferred from platform code.
