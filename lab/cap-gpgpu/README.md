# cap-gpgpu lab

GPU particles and instancing for the web-developer pack. Recipes:
`skills/web-developer/library/craft/cap-gpgpu*.md`.

- `npm install`, then `npm run dev` (port 4711).
- Pages: `01-particles` (FBO morph), `02-field` (instanced spring
  field), `03-assemble` (picture assembled on scroll). Page copy is
  plain words; the technique notes live here and in the recipes.
- `?debug` shows the tier, point count and frame rate in the corner.
- Query: `?tier=high|low|poster` forces a tier (software GL is read as
  poster), `?n=` sets the texture side, `?still=1` skips the loop so
  `window.__api.step(n)` can drive fixed 1/60 s ticks.
- Stills: `NODE_PATH=$(npm root -g) node tools/shoot.mjs [prefix]`
  (list in `tools/shots.json`; `REDUCE=1` and `TIER=poster SUFFIX=-x`
  give the fallback paths). Posters: `node tools/poster.mjs`. Real
  scroll: `node tools/scroll.mjs [phone]`. Freeze test:
  `node tools/freeze-check.mjs`.
- Assets: Poly Haven Camera_01 geometry (CC0). Demo 3 assembles a lit
  render of it: `node tools/picture.mjs` (dev server running) writes
  `public/pictures/camera-{desktop,phone}.jpg`.
- Nothing here was timed on a real GPU: captures use SwiftShader.
