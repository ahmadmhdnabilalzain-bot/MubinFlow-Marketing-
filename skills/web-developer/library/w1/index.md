# W1: real-time 3D on the web (index)

This is the unit index (`library/w1/index.md`). Read it first for any 3D page:
a menu that turns and reveals dishes, a configurator for a bike or car
workshop, a product viewer, a scroll story with a camera. It extends
[award-level techniques](../../frameworks/award-techniques.md), [3D asset
rules](../../frameworks/3d-asset-rules.md) and [scene fallbacks and
RTL](../../frameworks/scene-fallbacks-and-rtl.md) without repeating them.
Mastery bar: `LEDGER.md` 4dv, 4gs, 4gt, 4gv.

Verified: 2026-12-13. Every code pattern in these files was built and
run on 2026-12-13 in Chrome for Testing 158 driven by Playwright
(software GL, 1280 by 720, device scale factor 1, console checked,
frame rate timed with `requestAnimationFrame`). Software rasterising
gives no phone numbers; the files say where a number is a ratio only.
In the code listings the lines that set `window.__report` and
`window.__ready` are the test hooks; leave them out of a real page.
[judgment]

## Methods (each: decision rule, default, when to depart, the trap)

1. [Engine and renderer choice](3d-engine-choice.md): three.js,
   R3F, Babylon.js, PlayCanvas, model-viewer, Spline; WebGL against
   WebGPU today; bundle sizes measured.
2. [glTF pipeline](3d-gltf-pipeline.md): modelling and baking
   for the web, Blender export settings, Draco, meshopt, KTX2, WebP,
   instancing and LOD; the build script and its measured sizes.
3. [three.js core](3d-three-core.md): one loader, renderer
   settings, tone mapping, light without downloads, shadows, quality
   tiers, disposal proven by memory counts.
4. [R3F and drei patterns](3d-r3f-patterns.md): a scroll menu
   and a configurator with its state in the URL; the traps found.
5. [Shaders](3d-shaders-glsl-tsl.md): patched standard
   material, ShaderMaterial, TSL on WebGPU or WebGL; Arabic notes.
6. [Post-processing and budgets](3d-post-and-budgets.md):
   effects worth buying, adaptive resolution, instancing, LOD.
7. [Camera, scroll and picking](3d-camera-and-picking.md):
   scroll rail, selective rendering, BVH picking, framing.

## Playbooks (brief to launch, quality gate, worked example)

- [3D restaurant menu](3d-menu-site.md)
- [Bike or car configurator](3d-configurator-site.md)

## Tools, libraries, questions

- [Open-source libraries and verdicts](repos-w1.md)
- Script: `scripts/check-glb-budget.mjs` (budget check for a .glb; test
  beside it). Run it on every model before it reaches a page.
- Questions with keys: `evals/web-developer/w1-questions.md`.
- Sources S500 to S532 in [sources](../../sources.md).

## Known gaps

- WebGPU output was not seen (headless canvas capture blank); look on a
  real GPU browser before shipping a WebGPU path.
- Phone frame rates are not measured here: the budgets are judgment
  until a real device run is added to a project's build log.
- Arabic shaping inside the canvas (troika, MSDF) is untested; labels
  stay HTML.
