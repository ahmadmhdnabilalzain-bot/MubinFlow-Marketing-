# W1: real-time 3D on the web (index)

This is the unit index (`library/w1/index.md`). Read it first for any 3D page:
a menu that turns and reveals dishes, a configurator for a bike or car
workshop, a product viewer, a scroll story with a camera. It extends
[award-level techniques](../../frameworks/award-techniques.md), [3D asset
rules](../../frameworks/3d-asset-rules.md) and [scene fallbacks and
RTL](../../frameworks/scene-fallbacks-and-rtl.md) without repeating them.
For a live shader object, curved gallery, tunnel or film cards, take
[our effects library](our-effects-library.md) first. For buttons, cards
and forms, start from the
[shadcn/ui base layer](shadcn-base-layer.md).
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
8. [Codecs and texture modes 2026](3d-compression-2026.md): extension
   status, meshopt EXT or KHR, Draco rules, Basis modes, exporter
   image options, versions.

## Playbooks (brief to launch, quality gate, worked example)

- [3D restaurant menu](3d-menu-site.md)
- [Bike or car configurator](3d-configurator-site.md)

## Tools, libraries, questions

- [Open-source libraries and verdicts](repos-w1.md)
- Script: `scripts/check-glb-budget.mjs` (budget check for a .glb).
  You cannot run it: read it for the limits and apply them by hand to
  every model before it reaches a page.
- Sources S500 to S532 in [sources](../../sources.md).

## Reference: the check script that ran

Bundle a page with esbuild (`--bundle --format=esm`, the `three/addons`
alias, `--jsx=automatic` for React), set `window.__ready = true` when
the scene is up and `window.__report` to what you measured. The
script below is reference: read it, then write it into the workspace
with `site_workspace` (`act` = write); the agent does not run it, and
`site_check` and `site_look` give the same facts. It serves the
folder, opens it in Playwright's Chromium at 1280 by 720, device scale factor 1,
times `requestAnimationFrame` for three
seconds, lists console warnings and errors, and saves a screenshot.
Film it on a real GPU too (`site_check` with `film`) before any launch:
software GL shows logic and ratios, not phone speed.

```js reference
// check-page.mjs <dir> [query]  -> fps, console problems, screenshot
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

// ESM ignores NODE_PATH; the installed Playwright is found this way.
const { chromium } = createRequire(import.meta.url)('playwright');

const dir = path.resolve(process.argv[2]);
const MIME = { '.html': 'text/html', '.js': 'text/javascript',
  '.glb': 'model/gltf-binary', '.wasm': 'application/wasm' };
const server = http.createServer((req, res) => {
  const file = path.join(dir, decodeURIComponent(req.url.split('?')[0]));
  if (!file.startsWith(dir) || !fs.existsSync(file)
    || fs.statSync(file).isDirectory()) {
    res.statusCode = file.endsWith('favicon.ico') ? 204 : 404;
    return res.end();
  }
  res.setHeader('content-type', MIME[path.extname(file)] || 'x/y');
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(0, r));
const browser = await chromium.launch({
  args: ['--no-sandbox', '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({
  viewport: { width: 1280, height: 720 }, deviceScaleFactor: 1 }))
  .newPage();
const problems = [];
page.on('console', (m) => { if (['error', 'warning'].includes(m.type())
  && !/GPU stall|ReadPixels/.test(m.text())) problems.push(m.text()); });
page.on('pageerror', (e) => problems.push(e.message));
await page.goto(`http://localhost:${server.address().port}/index.html`
  + (process.argv[3] || ''));
await page.waitForFunction(() => window.__ready === true, null,
  { timeout: 60000 });
const fps = await page.evaluate(() => new Promise((done) => {
  let n = 0, worst = 0, last = performance.now(); const t0 = last;
  (function tick(t) {
    n++; worst = Math.max(worst, t - last); last = t;
    if (t - t0 < 3000) requestAnimationFrame(tick);
    else done({ fps: +(n / ((t - t0) / 1000)).toFixed(1),
      worstMs: +worst.toFixed(1) });
  })(t0);
}));
await page.screenshot({ path: `${path.basename(dir)}.png` });
console.log(JSON.stringify({ fps, problems,
  report: await page.evaluate(() => window.__report || null) }));
await browser.close(); server.close();
```

## Known gaps

- WebGPU output was not seen (headless canvas capture blank); film it on
  a real GPU (`site_check` with `film`) before shipping a WebGPU path.
- Phone frame rates are not measured here: the budgets are judgment
  (no real-device tool exists): say a phone run is emulated.
- Arabic shaping inside the canvas (troika, MSDF) is untested; labels
  stay HTML.
