# Spatial starter: where every visual web build begins

Verified: 2026-12-14

When you need X, read from the line of Y: "When to use" decides if
this is the base; "How to start" is the first ten minutes; "Swap the
subject" is the edit; "Performance budget" is the gate before review.

## When to use

Use it for any page whose first screen is a hero, a launch, a
portfolio or a campaign: the 3D scene is the page (LEDGER 4jb), not a
decoration on a template. Do not start from a blank HTML page, and do
not build cards, pills, dashboards or browser mock-ups as the subject
(LEDGER 4iy, 4jb). Skip it only for a form-first or text-only page
(a legal notice, a checkout), and say why in the build notes.

## How to start

1. Copy `skills/web-developer/templates/spatial-starter/` into the
   project, without `node_modules` and `dist`.
2. `npm install`, then `npm run dev` (port 4801). Check the demo runs
   before touching anything.
3. Edit only four places: `src/scene/` (the subject), `src/config.ts`
   (stops, palette), `src/copy.ts` (words, both locales) and
   `src/styles.css` (tokens). The nine modules stay as they are; fix a
   module only in the template, then re-copy.
4. Declare sections as depth stops in `STOPS`. One stop is one
   section, one camera point, one headline.
5. `npm run build`, `npm run shots`, view the six shots, then
   `node tools/check-modes.mjs`. Copy the scroll-0 shots to
   `public/stills/` so the no-WebGL still matches the real scene.

Versions are pinned and GSAP is banned (LEDGER 4dx): scroll is Lenis
read through a store, reveals are Motion, and the camera is a
CatmullRom rail [S39600][S39601][S39604][S39605].

## Swap the subject

- Another glyph: change `char` in `GlyphSubject` (`Scene.tsx`). Any OFL
  font works in woff, ttf or otf form (not woff2): copy it to
  `public/fonts`, keep its licence file beside it, point
  `GLYPH_FONT` at it [S39606][S39607].
- A logo or a model: replace `GlyphSubject` with a glTF mesh (see
  [glTF assets](3d-gltf-assets.md)) or an `ExtrudeGeometry` from an
  SVG outline; keep the material (`GlassMaterial` or `BrushedMetal`)
  and the `useTilt` ref. The subject must be a designed form, never a
  sphere, a torus or a blob (LEDGER 4ix).
- Another material: `preset="crystal" | "frosted" | "tinted"`; for
  anything else, tune `glassPresets` in `materials/glass.tsx`.
  `applyDisplacement` adds simplex-noise vertex motion to a
  standard material [S39610].
- Another light: replace the HDRI file and `HDRI` in `Lights.tsx`
  (Poly Haven, CC0 only) [S39609].
- Another language: add a locale to `copy.ts` and `Locale`; the layout
  already uses logical properties, so Arabic needs no overrides. The
  Arabic face is a variable-font slot, `public/fonts/arabic-variable
  .woff2` [S39608].

## Performance budget

Gate: 60 fps at 1440 x 900 on a mid laptop with integrated graphics,
at the default `high` level, with the demo's scroll path. Measure on
real hardware with `npm run fps` or the browser's performance panel;
software GL (CI, containers) reports 1 to 10 fps and says nothing about
real devices.

| Item | Budget |
|------|--------|
| First paint JS (index + react + motion) | 120 KB gzip or less |
| 3D chunks (three, drei, post, glyph, scene) | 400 KB gzip or less |
| Total JS | 520 KB gzip or less |
| Transmission (glass) meshes on screen | 3 or fewer |
| Draw calls | 150 or fewer |
| Triangles | 400 k or fewer |
| HDRI | 1k, 1.6 MB or less; never 2k on first load |
| Textures | 1024 px or smaller; 2048 only for a hero map |
| Still images (fallback) | 60 KB or less each, jpg |
| Pixel ratio | clamped to [1, 2]; the monitor steps it down |

The starter measured at 459 KB total gzip JS in the demo: 113 KB
before the canvas, 346 KB deferred. Glass is the costly item: if the
frame time is over budget, drop the quality level first (`?quality=low`
shows the floor), then glass samples, then fragment count.

## Failure it prevents

A flat page with a 3D logo pasted on; a hero that blocks first paint on
a megabyte of three.js; a black page where WebGL fails; type that
breaks in Arabic; a page that spins the GPU in a hidden tab; a camera
that fights the scroll because two clocks run.

## Phone version

Same scene. The rail pulls the camera back on portrait screens
(`portraitPullback`), the cursor follower is absent on touch, Lenis
smooths wheel input only and touch scroll stays native, and the
quality monitor drops the level on slow devices. Shots at 375 are part
of the gate. Reduced motion and no-WebGL pages both show a composed
still, never a blank screen [S39602][S39603].
