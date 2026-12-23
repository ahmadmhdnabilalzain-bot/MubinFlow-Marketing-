# Spatial starter: where every visual web build begins

Verified: 2026-12-14

When you need X, read from the line of Y: "When to use" decides if
this is the base; "How to start" is the first ten minutes; "Swap the
subject" is the edit; "Performance budget" is the gate before review.

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
The `spatial-starter` is refused: its faceted shards are objects built
from shapes, and `site_workspace` will not seed it. A hero is a
generated picture or film, the client's own, or a supplied model. The
camera, loading and budget notes below still apply to those.

## When to use

Use it for any page whose first screen is a hero, a launch, a
portfolio or a campaign: the 3D scene is the page (LEDGER 4jb), not a
decoration on a template. Do not start from a blank HTML page, and do
not build cards, pills, dashboards or browser mock-ups as the subject
(LEDGER 4iy, 4jb). Skip it only for a form-first or text-only page
(a legal notice, a checkout), and say why in the build notes.

## How to start

1. Seed the project with `site_workspace` (act `seed`, template
   `spatial-starter`), then act `install`, then act `preview`. Check
   the seeded scene renders before touching anything.
2. Edit only four places: `src/scene/` (the subject), `src/config.ts`
   (stops, palette), `src/copy.ts` (every string, both locales) and
   `src/styles.css` (tokens). The nine modules stay as they are.
3. Declare sections as depth stops in `STOPS`. One stop is one
   section, one camera point, one headline.
4. Imagery the scene needs (textures, the still) comes from
   `media_make`; replace the two stills in `public/stills/` with
   shots of your own scene so the no-WebGL page matches it.
5. Act `build`, then `site_check` at eight widths, and fix what it
   reports. Also open the page with `?webgl=off`, `?motion=reduce`
   and `?lang=ar`: each must show a composed page.

The project builds with Vite base `./`, so it runs from any folder.
Versions are pinned and GSAP is banned (LEDGER 4dx): scroll is native
read through a store, reveals are Motion, and the camera is a
CatmullRom rail [S39611][S39612][S39604][S39605].

## Swap the subject

- Another glyph: change `char` in `GlyphSubject` (`Scene.tsx`). The
  starter ships one OFL display face as a three.js typeface file
  (`public/fonts/glyph-display.typeface.json`). Another OFL face
  arrives as a typeface file the agent makes with its own tools, kept
  in `public/fonts` with its licence file and set in `GLYPH_FONT`; if
  it cannot make one, keep the shipped face [S39606][S39607].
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
at the default `high` level, with the seeded scroll path. Software
rendering (headless checks) reports 1 to 10 fps and says nothing about
real devices: judge frame time from the structure below, and check the
shots rather than the fps.

| Item | Budget |
|------|--------|
| First paint JS (index + react + motion) | 120 KB gzip or less |
| 3D chunks (three, drei, post, scene) | 350 KB gzip or less |
| Total JS | 470 KB gzip or less |
| Transmission (glass) meshes on screen | 3 or fewer |
| Draw calls | 150 or fewer |
| Triangles | 400 k or fewer |
| HDRI | 1k, 1.6 MB or less; never 2k on first load |
| Textures | 1024 px or smaller; 2048 only for a hero map |
| Still images (fallback) | 60 KB or less each, jpg |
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
