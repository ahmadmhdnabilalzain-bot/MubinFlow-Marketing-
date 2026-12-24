# Spatial starter: where every visual web build begins

Verified: 2026-12-14

When you need X, read from the line of Y: "When to use" decides if
this is the base; "How to start" is the first ten minutes; "Swap the
subject" is the edit; "Performance budget" is the gate before review.

## When to use

Use it for a hero, launch, portfolio or campaign page whose depth is a
live 3D scene: the scene is the page (LEDGER 4jb), not a decoration on a
template. A brand page may instead take film or 3D made in advance
(5bb). Do not start from a blank HTML page, and do
not build cards, pills, dashboards or browser mock-ups as the subject
(LEDGER 4iy, 4jb). Skip it only for a form-first or text-only page
(a legal notice, a checkout), and say why in the build notes.

## How to start

1. Seed the project with `site_workspace` (act `seed`, template
   `spatial-starter`), then act `install`, then act `preview`. Check
   the seeded scene renders before touching anything.
   It shows our stand-in model, which the build refuses: put a supplied
   or generated model in its place (below).
2. Edit only four places: `src/scene/` (the subject), `src/config.ts`
   (stops, palette), `src/copy.ts` (every string, chosen languages) and
   `src/styles.css` (tokens). The nine modules are plumbing and stay.
   The layout, type and story are this client's own, never the demo's
   (4tj, 4rf); change the stops and styles until it is.
3. Declare sections as depth stops in `STOPS`. One stop is one
   section, one camera point, one headline.
4. Imagery the scene needs comes from the picture seat or the
   client. The starter needs `public/stills/hero-phone.jpg` and
   `hero-desktop.jpg`, shots of your own scene, so the no-WebGL page
   matches it; the build stops until both are there.
5. Act `build`, then `site_check` at every width of the list (320, 390, 768,
   1024, 1440, 1920 px and a phone held sideways), and fix what it reports. Also
   open the page with `?webgl=off`, `?motion=reduce` and, where Arabic is
   chosen, `?lang=ar`: each must
   show a composed page.

The project builds with Vite base `./`, so it runs from any folder.
Versions are pinned and GSAP is banned (LEDGER 4dx): scroll is native
read through a store, reveals are Motion, and the camera is a
CatmullRom rail [S39611][S39612][S39604][S39605].

## Swap the subject

- The shipped subject is `ModelSubject` (`Scene.tsx`), which loads
  `public/models/stand-in.glb`. Put a supplied, scanned or generated
  glTF model with its record beside it (see
  [glTF assets](3d-gltf-assets.md)), point `MODEL` at it and delete the
  stand-in. The subject is a model with a record, never a shape built
  in code (LEDGER 4ix, 5ad), and lettering is real type, never an
  extruded glyph.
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

Gate: 30 to 60 frames a second, aiming at 60, at 1440 x 900 on a mid
laptop with integrated graphics, at the default `high` level, with the
seeded scroll path. Software
rendering (headless checks) reports 1 to 10 fps and says nothing about
real devices: judge frame time from the structure below, and check the
shots rather than the fps.

| Item | Aim (size) or limit |
|------|--------|
| First paint JS (index + react + motion) | aim 120 KB gzip |
| 3D chunks (three, drei, post, scene) | aim 350 KB gzip |
| Total JS | aim 470 KB gzip |
| Transmission (glass) meshes on screen | 3 or fewer |
| Draw calls | 150 or fewer |
| Triangles | 400 k or fewer |
| HDRI | 1k, aim 1.6 MB; never 2k on first load |
| Textures | 1024 px or smaller; 2048 only for a hero map |
| Still images (fallback) | aim 60 KB each, jpg |
| Pixel ratio | clamped to [1, 2]; the monitor steps it down |

The seeded scene measures 433 KB total gzip JS: 112 KB before the
canvas, 321 KB deferred. Glass is the costly item: if the
frame time is over budget, drop the quality level first (`?quality=low`
shows the floor), then glass samples, then fragment count.

## Failure it prevents

A flat page with a 3D logo pasted on; a hero that blocks first paint on
a megabyte of three.js; a black page where WebGL fails; type that
breaks in Arabic; a page that spins the GPU in a hidden tab; a camera
that fights the scroll because two clocks run.

## Phone version

Same scene. The rail pulls the camera back on portrait screens
(`portraitPullback`), the cursor follower is absent on touch, scroll
stays native, and the
quality monitor drops the level on slow devices. Shots at 375 are part
of the gate. Reduced motion and no-WebGL pages both show a composed
still, never a blank screen [S39602][S39603].
