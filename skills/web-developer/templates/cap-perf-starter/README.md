# Heavy 3D hero starter: poster first, budgeted, freed on exit

A page that paints a still first and brings a live 3D scene in behind
it without moving anything. Seed it, then replace the stand-in object,
the two posters and the copy.

## What it does

- Paints a poster as the first frame; three.js loads after LCP.
- Classifies the device (`src/tier.js`): software GL, no WebGL or
  reduced motion keep the poster only.
- Holds a frame budget by trading pixel ratio (`src/lib/budget.js`).
- Stops rendering offscreen and on a hidden tab
  (`src/lib/lifecycle.js`); `unmount()` in `src/main.js` frees the GPU.
- Scroll turns the camera; the copy moves with transform and opacity.

## Use

1. Replace `public/poster-wide.webp` (16:10) and `poster-tall.webp`
   (about 390x844) with stills of your real scene.
2. Set `MODEL` in `src/scene.js` to a meshopt + KTX2 `.glb`. Until then
   a stand-in object keeps the page runnable.
3. Install, build and preview with `site_workspace`; check widths with
   `site_check`. Add `?tier=low` or `?tier=poster` to see each path.

The transcoder is copied from three.js into `public/basis` by
`copy-basis.mjs` before dev and build.

Recipe: `library/craft/cap-perf.md`.
