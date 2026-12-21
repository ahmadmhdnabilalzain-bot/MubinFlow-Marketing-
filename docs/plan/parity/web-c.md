# Parity audit: web-c (component and motion libraries, agency sites)

Audited 21 December 2026 for the brief W-PARITY-AUDIT (LEDGER 4vy). Slice:
docs/plan/cap-map/web-c.md, service website. Branch claude/gap-parity-web-bc.
Nothing here judges a picture (4tr). No spend.

## How this was checked

- Every row the map marks MISSING was looked up in the code,
  org/web-blocks.json, the order registry (tools/lib/web-runtime/registry.mjs)
  and docs/verification. The map's 24 MISSING rows were all built by the capc
  units; each was then split where a mode of the built unit is held out of the
  catalogue.
- Reach means an order can place it: a data-mf-block id and an adapter in the
  registry, accepted by the real assembler. FX_HELD_OUT in that registry is
  empty, so every fx folder is placeable; what is held out is a mode inside a
  block, listed as b and c rows.
- Run today: tools web-orders, web-assemble-fx, web-gap-ban-fit-b,
  web-live-cursors, web-b-reach: 52 pass, 0 fail before the two builds below.
  site-runtime vitest (src/fx and tests/web-b-*): 964 pass, 2 skipped, 0 fail.
- HAVE rows of the map were not re-audited.
- The older note docs/verification/w-capc-wire.txt still says electric,
  path-scrub, text-glyph and lanyard are held out; later units (gap-ban-fit-a,
  gap-ban-fit-b) placed them. The registry is the truth.

## Table

| id | technique | verdict | evidence | unit |
| --- | --- | --- | --- | --- |
| TX04 | Scramble, decrypt, shuffle text | BUILT | text-cycle | - |
| TX05 | Typewriter with caret | BARRED | text-cycle | - |
| TX06 | Rotating phrase swap | BUILT | text-swap | - |
| TX07 | Split-flap board text | BUILT | text-swap | - |
| TX08 | Glitch and RGB-split text | BUILT | text-glyph | - |
| TX09 | Outline draw-on then fill | BUILT | text-glyph | - |
| TX09b | Gradient sheen on text | BARRED | E:TX09b | - |
| TX14 | Highlight and underline marks, word focus | BUILT | text-marks | - |
| TX14b | Strike mark | BUILT | text-marks | parity-marks-strike |
| TX15 | Text through a shader | BUILT | text-gl | - |
| CU04 | Image trail along the pointer | BUILT | cursor-image | - |
| CU06 | Live visitor cursors | BUILT | live-cursors | - |
| CU07 | Pointer spotlight and glare | BUILT | glow-surfaces | - |
| CU07b | Travelling border light | BARRED | E:CU07b | - |
| CU10 | Cursor burns a halftone or dither image | BUILT | cursor-image | - |
| BG07 | CRT, radar, dither backgrounds | BUILT | bg-retro | - |
| BG07b | Glyph columns | BUILT | bg-retro | parity-bg-glyphs |
| BG08 | Metaballs and ferrofluid fields | BUILT | bg-liquid | - |
| BG08b | Liquid-metal paint | BUILT | bg-liquid | parity-bg-metal |
| BG10 | Lightning and electric arcs | BUILT | electric | - |
| CP03 | SVG path drawn or followed by scroll | BUILT | path-scrub | - |
| CP04 | Dock, gooey and flowing menus | BUILT | nav-fx | - |
| CP05 | Masonry, expand, accordion panels | BUILT | gallery-fx | - |
| CP06 | Hold and slide-to-confirm controls | BUILT | micro-tactile | - |
| CP06b | Squish/scrub | BUILT | micro-tactile | parity-micro-squish |
| CP06c | Confetti burst | BARRED | E:CP06c | - |
| CP09 | Dotted globe and UAE map with arcs | BUILT | globe | - |
| CP10 | Hanging badge on a physics rope | BUILT | lanyard | - |
| CP11 | Card flip and ticket tear | BUILT | paper-fx | - |
| CP11b | Sticker peel | BUILT | paper-fx | parity-paper-peel |
| CP12 | Webcam pixel grid with consent | BUILT | webcam-grid | - |
| CP13 | Progress, hide on scroll, share, squircle | BUILT | site-utils | - |
| CP13b | Key shortcuts | BUILT | site-utils | parity-utils-keys |
| CP13c | Exit prompt | BUILT | site-utils | parity-utils-exit |
| OB07 | Portrait-only guard on phones | BARRED | E:OB07 | - |
| CP16 | Developer-only parts (code, CLI docs) | BARRED | E:CP16 | - |

The evidence cell is the catalogue block id, or E:id where there is none. Full
evidence follows.

## Evidence by id

- TX04 Scramble, decrypt, shuffle text: Code
  packages/site-runtime/src/fx/text-cycle/scramble.ts. Order path: block
  text-cycle, adapter fx/text.ts textCycle. Tests:
  packages/site-runtime/src/fx/text-cycle/scramble.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-fx-behaviour.test.mjs. Proof:
  docs/verification/capc-text-cycle.txt.
- TX05 Typewriter with caret: Code
  packages/site-runtime/src/fx/text-cycle/typewriter.ts (tests beside it) is
  built, but the adapter fixes kind to scramble and no enum offers it. Rule
  4se: docs/standards/ui-bans-2.md, Motion: 'typewriter headlines'. Kept out
  on purpose (tools/web-capc-wire note,
  docs/verification/capc-text-cycle.txt).
- TX06 Rotating phrase swap: Code
  packages/site-runtime/src/fx/text-swap/rotate.ts. Order path: block
  text-swap mode rotate, adapter fx/text.ts textSwap. Tests:
  packages/site-runtime/src/fx/text-swap/text-swap.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs. Proof: docs/verification/capc-text-swap.txt.
- TX07 Split-flap board text: Code
  packages/site-runtime/src/fx/text-swap/flap.ts. Same block, mode flap. Tests
  as TX06. Proof: docs/verification/capc-text-swap.txt.
- TX08 Glitch and RGB-split text: Built in the ban-fit form: two aria-hidden
  ghosts in the text's own colour, no pink or cyan, none under reduced motion.
  Code packages/site-runtime/src/fx/text-glyph/split.ts. Order path: block
  text-glyph mode split, adapter fx/glyph.ts textGlyph. Tests:
  packages/site-runtime/src/fx/text-glyph/glyph.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-text-glyph.txt, docs/verification/gap-ban-fit-a.txt.
- TX09 Outline draw-on then fill: Code
  packages/site-runtime/src/fx/text-glyph/outline-fill.ts (plain CSS, no SVG).
  Block text-glyph mode outline. Tests as TX08. Arabic gets plain fill only.
  Proof: docs/verification/gap-ban-fit-a.txt.
- TX09b Gradient sheen on text: Rule 4se: ui-bans-2.md, 'Gradient text on
  headline words'; the gradient-text gate of 4se C. The sheen code was removed
  by gap-ban-fit-a (docs/verification/gap-ban-fit-a.txt).
- TX14 Highlight and underline marks, word focus: Code
  packages/site-runtime/src/fx/text-marks/{marks,index,contrast}.ts. Order
  path: block text-marks, adapter fx/text.ts textMarks (mark and focus).
  Tests: packages/site-runtime/src/fx/text-marks/marks.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-fx-behaviour.test.mjs. Proof:
  docs/verification/capc-text-marks.txt.
- TX14b Strike mark: Found BUILT-UNREACHED (the enum offered highlight and
  underline only) and built here: enum gains strike. Order path: block
  text-marks kind strike. Test: tools/web-parity-fx.test.mjs. Proof:
  docs/verification/parity-fx.txt (Chromium, 1440 and 375).
- TX15 Text through a shader: Code packages/site-runtime/src/fx/text-gl/.
  Block text-gl (warp, ascii, assemble), adapter fx/text.ts textGl. Tests:
  packages/site-runtime/src/fx/text-gl/text-gl.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-text-gl.txt.
- CU04 Image trail along the pointer: Code
  packages/site-runtime/src/fx/cursor-image/image-trail.ts. Block cursor-image
  mode trail, adapter fx/cursor.ts cursorImage. Tests:
  packages/site-runtime/src/fx/cursor-image/image-trail.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-cursor-image.txt.
- CU06 Live visitor cursors: Code packages/site-runtime/src/fx/live-cursors/,
  relay packages/site-runtime/relay/. Block live-cursors is off by default,
  only speaks to the site's own relay path, refused in words otherwise. The
  map's 'owner:4uo' is stale: 4uo is about replies, not presence. Tests:
  packages/site-runtime/src/fx/live-cursors/live-cursors.test.ts,
  tools/web-live-cursors.test.mjs, tools/web-presence-browser.test.mjs. Proof:
  docs/verification/w-gap-cursors.txt.
- CU07 Pointer spotlight and glare: Code
  packages/site-runtime/src/fx/glow-surfaces/{spotlight,glare}.ts. Block
  glow-surfaces (spotlight, glare), adapter fx/glow.ts glowSurfaces. Tests:
  packages/site-runtime/src/fx/glow-surfaces/glow-surfaces.test.ts,
  tools/web-assemble-fx.test.mjs. Proof:
  docs/verification/capc-glow-surfaces.txt.
- CU07b Travelling border light: Code
  packages/site-runtime/src/fx/glow-surfaces/border-beam.ts exists, not in the
  enum. Rule 4sd: docs/standards/ui-bans.md s2, no glowing neon outer borders.
- CU10 Cursor burns a halftone or dither image: Code
  packages/site-runtime/src/fx/cursor-image/burn-through.ts. Block
  cursor-image mode burn (veil halftone or dither). Tests as CU04. Proof:
  docs/verification/capc-cursor-image.txt.
- BG07 CRT, radar, dither backgrounds: Code
  packages/site-runtime/src/fx/bg-retro/{crt,radar,dither}.ts. Block bg-retro,
  adapter fx/backgrounds.ts bgRetro. Tests:
  packages/site-runtime/src/fx/bg-retro/*.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-fx-browser.test.mjs,
  tools/web-orders.test.mjs. Proof: docs/verification/capc-bg-retro.txt.
- BG07b Glyph columns: Code packages/site-runtime/src/fx/bg-retro/glyphs.ts is
  built; closed 21 December (gs-web-enums, the lead ruled yes): kind glyphs is
  in the bg-retro enum, in cool grey and paper only. Test:
  tools/web-parity-enums.test.mjs. Proof: docs/verification/gs-web-enums.txt.
- BG08 Metaballs and ferrofluid fields: Code
  packages/site-runtime/src/fx/bg-liquid/{metaballs,ferro,sim}.ts. Block
  bg-liquid, adapter fx/backgrounds.ts bgLiquid. Tests:
  packages/site-runtime/src/fx/bg-liquid/*.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-fx-browser.test.mjs. Proof:
  docs/verification/capc-bg-liquid.txt.
- BG08b Liquid-metal paint: Code
  packages/site-runtime/src/fx/bg-liquid/metal-paint.ts (test beside it, proof
  shows metal-en and metal-ar). Closed 21 December (gs-web-enums): kind metal
  is in the bg-liquid enum; the mask is the mount's own words. Test:
  tools/web-parity-enums.test.mjs. Proof: docs/verification/gs-web-enums.txt.
- BG10 Lightning and electric arcs: Ban-fit form: hairline at most 1.25 px, no
  blur, paper or grey colour. Code packages/site-runtime/src/fx/electric/.
  Block electric, adapter fx/electric.ts. Tests:
  packages/site-runtime/src/fx/electric/*.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/gap-ban-fit-a.txt, docs/verification/capc-electric.txt.
- CP03 SVG path drawn or followed by scroll: Line built at run time from the
  mount's own children, so no authored SVG. Code
  packages/site-runtime/src/fx/path-scrub/. Block path-scrub, adapter
  fx/pathscrub.ts. Tests: packages/site-runtime/src/fx/path-scrub/spec.test.ts
  (+ beam browser), tools/web-gap-ban-fit-b.test.mjs. Proof:
  docs/verification/gap-ban-fit-b.txt, docs/verification/capc-path-scrub.txt.
- CP04 Dock, gooey and flowing menus: Code
  packages/site-runtime/src/fx/nav-fx/{dock,gooey,flowing}.ts. Block nav-fx,
  adapter fx/nav.ts navFx. Tests:
  packages/site-runtime/src/fx/nav-fx/nav-fx.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs. Proof: docs/verification/capc-nav-fx.txt.
- CP05 Masonry, expand, accordion panels: Code
  packages/site-runtime/src/fx/gallery-fx/. Block gallery-fx, adapter
  fx/gallery.ts. Tests:
  packages/site-runtime/src/fx/gallery-fx/gallery-fx.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-gallery-fx.txt.
- CP06 Hold and slide-to-confirm controls: Code
  packages/site-runtime/src/fx/micro-tactile/{hold,slide}.ts. Block
  micro-tactile (hold, slide), adapter fx/micro.ts microTactile. Tests:
  packages/site-runtime/src/fx/micro-tactile/logic.test.ts, live.test.ts (+
  browser), tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-micro-tactile.txt.
- CP06b Squish/scrub: Code
  packages/site-runtime/src/fx/micro-tactile/{squish,scrub}.ts is built and
  proved in docs/verification/capc-micro-tactile.txt. Closed 21 December
  (gs-web-enums): modes squish and scrub drive the checkbox or range the
  mount holds. Test: tools/web-parity-enums.test.mjs. Proof:
  docs/verification/gs-web-enums.txt.
- CP06c Confetti burst: Code
  packages/site-runtime/src/fx/micro-tactile/confetti.ts exists, not in the
  enum. Rule 4sh: ui-bans-3.md #186, no confetti explosions in a high-trust
  B2B workflow. The ban names B2B flows; the order has no consumer flag, so
  the lead may rule otherwise.
- CP09 Dotted globe and UAE map with arcs: Code
  packages/site-runtime/src/fx/globe/. Block globe, adapter fx/globe.ts.
  Tests: packages/site-runtime/src/fx/globe/{globe,labels,lifecycle}.test.ts,
  tools/web-assemble-fx.test.mjs. Proof: docs/verification/capc-globe.txt.
  Arabic map labels are DEFERRED (4wa): lang is en only until the gate passes.
- CP10 Hanging badge on a physics rope: Own rope solver replaced the 1.6 MB
  engine; page runtime stays under its cap. Code
  packages/site-runtime/src/fx/lanyard/. Block lanyard, adapter fx/lanyard.ts.
  Tests: packages/site-runtime/src/fx/lanyard/*.test.ts,
  tools/web-gap-ban-fit-b.test.mjs, tools/web-assemble-fx.test.mjs. Proof:
  docs/verification/gap-ban-fit-b.txt.
- CP11 Card flip and ticket tear: Code
  packages/site-runtime/src/fx/paper-fx/{flip,tear}.ts. Block paper-fx (flip,
  tear), adapter fx/paper.ts. Tests:
  packages/site-runtime/src/fx/paper-fx/*.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-paper-fx.txt.
- CP11b Sticker peel: Found BUILT-UNREACHED (held out because the flap was a
  beige gradient, 4se E) and built here: the back is one colour (grey by
  default, flap.ts), mode corner (the peel) is in the enum, a beige props.flap
  is refused in words. Code packages/site-runtime/src/fx/paper-fx/peel.ts.
  Tests: tools/web-parity-peel.test.mjs,
  packages/site-runtime/src/fx/paper-fx/flap.test.ts. Proof:
  docs/verification/parity-fx.txt (Chromium, 1440 and 375).
- CP12 Webcam pixel grid with consent: Opens no camera until a trusted click
  (consent.ts). Code packages/site-runtime/src/fx/webcam-grid/. Block
  webcam-grid, adapter fx/webcam.ts. Tests:
  packages/site-runtime/src/fx/webcam-grid/*.test.ts,
  tools/web-assemble-fx.test.mjs, tools/web-fx-browser.test.mjs. Proof:
  docs/verification/capc-webcam-grid.txt. Arabic words are DEFERRED (4wa).
- CP13 Progress, hide on scroll, share, squircle: Code
  packages/site-runtime/src/fx/site-utils/{progress,hide,share,squircle}.ts.
  Block site-utils, adapter fx/utils.ts siteUtils. Tests:
  packages/site-runtime/src/fx/site-utils/site-utils.test.ts (+ browser),
  tools/web-assemble-fx.test.mjs, tools/web-orders.test.mjs. Proof:
  docs/verification/capc-site-utils.txt.
- CP13b Key shortcuts: Found BUILT-UNREACHED (the enum held it out for want of
  a script callback) and built here. Code
  packages/site-runtime/src/fx/site-utils/keys.ts (guarded against typing;
  Arabic keyboards handled) plus a keys mode in adapter fx/utils.ts: j and k a
  screen, / the search field; the mount's words are the help line. Test:
  tools/web-parity-fx.test.mjs. Proof: docs/verification/parity-fx.txt.
- CP13c Exit prompt: Code packages/site-runtime/src/fx/site-utils/exit.ts
  (prompts only after a consent choice). Closed 21 December (gs-web-enums,
  the lead ruled yes): site-utils mode exit, once, calm, never on touch.
  Test: tools/web-parity-enums.test.mjs. Proof:
  docs/verification/gs-web-enums.txt.
- OB07 Portrait-only guard on phones: Map state OUT: blocks visitors; we adapt
  the layout. No ledger id; the lead should confirm this stays out.
- CP16 Developer-only parts (code, CLI docs): Map state OUT: aimed at
  developers, not UAE clients. No ledger id (scope: UAE businesses). The lead
  should confirm.

## Build units (for MISSING and BUILT-UNREACHED)

Every unit edits one descriptor in packages/site-runtime/src/fx/catalogue-a.ts
or catalogue-b.ts (different descriptors, so the merges are clean), one
adapter file and a new test. Run tools/gen-web-blocks.mjs after merging, never
by hand on each branch. Groups G1 to G5 touch different adapter files; units
inside a group run one after the other.

### parity-marks-strike (about 1 h) closes TX14b

Group G1. Files: the text-marks descriptor in
  packages/site-runtime/src/fx/catalogue-b.ts (kind enum gains strike),
  tools/web-parity-fx.test.mjs (new). The adapter fx/text.ts already passes
  kind through. Order path: block text-marks kind strike. Test: assemble
  accepts strike and refuses a kind not in the enum (fails today with the enum
  refusal); contrast check still applies. Free proof: Chromium, a struck old
  price in English and Arabic, reduced motion,
  docs/verification/parity-marks-strike.txt. BUILT by this worker; proof
  docs/verification/parity-fx.txt.

### parity-utils-keys (about 1.5 h) closes CP13b

Group G2. Files: the site-utils descriptor in catalogue-b.ts (mode gains
  keys), tools/lib/web-runtime/fx/utils.ts (keys branch),
  tools/web-parity-fx.test.mjs. Order path: block site-utils mode keys; the
  mount's own words are the visible help line. Test: j and k scroll a screen,
  / focuses the first search field, nothing fires while typing; mode keys
  refused without words. Free proof: Chromium key presses, scroll offsets read
  back, docs/verification/parity-utils-keys.txt. BUILT by this worker; proof
  docs/verification/parity-fx.txt.

### parity-utils-exit (about 1.5 h) closes CP13c

Group G2, after parity-utils-keys. Files: utils.ts, the site-utils descriptor,
  a test. Needs a lead ruling first (see row). Test: the prompt appears at
  most once, only after consent, never on a phone back gesture. Free proof:
  Chromium.

### parity-paper-peel (about 2 h) closes CP11b

Group G3. Files: the paper-fx descriptor in catalogue-b.ts (mode gains
  corner), tools/lib/web-runtime/fx/paper.ts, fx/paper-fx/peel.ts (flap colour
  from the order's own picture or a grey, never beige),
  tools/web-parity-peel.test.mjs. Order path: block paper-fx mode peel. Test:
  flap colour never within the beige band; reduced motion shows the sticker
  flat. Free proof: Chromium. BUILT by this worker; proof
  docs/verification/parity-fx.txt.

### parity-micro-squish (about 2.5 h) closes CP06b

Group G4. Files: the micro-tactile descriptor in catalogue-a.ts (modes squish,
  scrub), tools/lib/web-runtime/fx/micro.ts, tools/web-parity-micro.test.mjs.
  Squish drives a checkbox the mount holds; scrub drives a range the mount
  holds, so no script callback is needed. Test: both change the real input's
  value and fire change; keyboard works; reduced motion. Free proof: Chromium.

### parity-bg-metal (about 2 h) closes BG08b

Group G5. Files: the bg-liquid descriptor in catalogue-a.ts (kind gains
  metal), tools/lib/web-runtime/fx/backgrounds.ts, a test. The mask is the
  mount's own text drawn to a canvas, so no mask file. Test: metal refused
  when the mount has no text; Arabic text masks too. Free proof: Chromium,
  both languages.

### parity-bg-glyphs (about 1.5 h) closes BG07b

Group G5, after parity-bg-metal. Needs a lead ruling (see row). Files: the
  bg-retro descriptor (kind gains glyphs), backgrounds.ts, a test. Paper or
  grey glyphs only. Free proof: Chromium.

## Counts

Rows audited 36: BARRED 6, BUILT 30, BUILT-UNREACHED 0. DEFERRED rows 0
(Arabic words on globe and webcam-grid are noted inside their BUILT rows under
4wa).
