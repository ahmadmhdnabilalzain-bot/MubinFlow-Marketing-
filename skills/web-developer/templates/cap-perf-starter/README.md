# Heavy 3D hero starter: poster first, budgeted, freed on exit

A page that paints a still first and brings a live 3D scene in behind
it without moving anything. Seed it, then add the supplied model, the two
posters and the copy. No stand-in object is drawn.

## What it does

- Paints a poster as the first frame; three.js loads after LCP.
- Classifies the device (`src/tier.js`): software GL, no WebGL or
  reduced motion keep the poster only.
- Lights the scene from a baked environment (`public/env/room.bin`,
  `src/lib/env.js`): no PMREM shader compile on the main thread.
- Draws the first live frame at 0.5 pixel ratio, then steps up to the
  tier's ratio (`ramp()` in `src/scene.js`, called by `src/main.js`).
- Holds a frame budget by trading pixel ratio (`src/lib/budget.js`).
- Stops rendering offscreen and on a hidden tab
  (`src/lib/lifecycle.js`); `unmount()` in `src/main.js` frees the GPU.
- Scroll turns the camera; the copy moves with transform and opacity.

## Use

1. Replace `public/poster-wide.webp` (16:10) and `poster-tall.webp`
   (about 390x844) with stills of your real scene.
2. Put a supplied meshopt + KTX2 `.glb` at `public/models/product.glb`
   (the `MODEL` path in `src/scene.js`). Without it the poster stays.
3. Install, build and preview with `site_workspace`; check widths with
   `site_check`. Add `?tier=low` or `?tier=poster` to see each path.

The transcoder is copied from three.js into `public/basis` by
`copy-basis.mjs` before dev and build.

Recipe: `library/craft/cap-perf.md`.

## Blocking time

Total blocking time of the load phase (first paint to the first live
frame), measured with `lab/cap-perf/tools/measure.mjs`: Chromium on a
390x844 phone at DPR 2.625, CPU 4x, Slow 4G, SwiftShader GL, build
served with brotli. Run `?tier=high` and `?tier=low` (software GL is
read as poster, so the tier is forced).

| Page | Before | After (three runs, ms) |
|---|---|---|
| `?tier=high` | 2428 ms | 181, 145, 121 |
| `?tier=low` | 1823 ms | 128, 130, 115 |

Target: under 200 ms. Met on all six runs.

What blocked the main thread, found with a CPU profile and a trace:
- One 1.9 s commit task: `PMREMGenerator.fromScene` compiles the GGX
  prefilter shaders on first use, and software GL has no parallel
  compile. A smaller cube size did not help (three never goes below
  256). Fix: bake the prefiltered cube once (`tools/bake-env.mjs`)
  and upload it as data. Cost now: a 213 KB brotli download that
  starts before the scene chunk is parsed.
- The first draw at the full pixel ratio, about 400 ms in one task.
  Fix: draw it at 0.5 and ramp up two frames later.
- MSAA on a DPR 2 or higher phone: removed, the density hides edges.

Honest limits: lab numbers on software GL, not a phone GPU. Frames
after the first live one cost 100 to 150 ms here; that is SwiftShader,
not a page cost, and is outside the window. The scene goes live at
about 4.2 s instead of 2.9 s on Slow 4G, because the baked environment
has to arrive first. Lighthouse 13 mobile is not usable on software GL
(frames never idle), so it was not used.

## Baking the environment

`NODE_PATH=$(npm root -g) node tools/bake-env.mjs` writes
`public/env/room.bin`: mip levels 128 to 8 px of the prefiltered room
lighting, six faces, RGBA half floats. Level 0 is rebuilt from level 1
at load (the 0.04 blur makes it smooth). Needs Playwright and
Chromium. To use another environment, change the scene built in
`tools/bake.js` and bake again.
