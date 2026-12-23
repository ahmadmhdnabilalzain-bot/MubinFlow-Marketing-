# Performance and loading choreography for a heavy WebGL hero

Verified: 2026-12-14

**Objects are never drawn in code.** A thing a visitor would name
is a generated picture or film, the client's own picture, or a 3D model
that is generated, scanned or supplied. Ask the picture seat for it.
The `cap-perf-starter` is refused: its hero is built from shapes. Use
the loading and budget notes with a supplied model or a film.

## Technique

Poster first, live scene behind it, budgeted by pixels. Start from
the starter `templates/cap-perf-starter/` (seed it with
`site_workspace`, then write your own scene and posters). Pieces:

1. `tier.js` classifies the GPU before three.js exists (poster, low,
   high; software GL gets the poster only).
2. The poster is the first paint. After LCP the scene chunk, the glb
   and the baked environment download together at low priority.
3. The canvas is created fresh, compiled with `compileAsync`, drawn
   once at pixel ratio 0.5, then cross-faded over the poster and
   stepped up to the tier's ratio two frames later. Same fixed box:
   no layout shift.
4. `budget.js` trades pixel ratio for frame time while it plays.
5. `lifecycle.js` stops the loop offscreen and on a hidden tab, and
   frees everything on a route change.
6. Lighting comes from an environment baked once (the starter
   ships `public/env/room.bin`) and uploaded as data, not built by
   `PMREMGenerator.fromScene` at start. See "Bake the environment".
7. Assets are prepared before they ship as meshopt geometry and KTX2
   textures (see Tuned values); `media_make` makes the posters.

## Evidence from the reference [S39216][S39218]

Lusion's bundle: `DPR = min(1.5, devicePixelRatio)`, a 2560x1440 pixel
cap, mobile width 812, one fixed canvas, webp textures. Apple's Siri
page: `preload="none"`, small and large sources by media query, media
paused off screen. The starter copies the idea (cap and budget pixels,
load nothing heavy before the first paint), not their code.

## Measured (lab, not field)

Chromium with CPU 4x and Slow 4G (1.6 Mbps, 150 ms), phone viewport
390x844 at DPR 2.625, SwiftShader GL (software, not a real GPU), build
served with brotli [S39443].
Check your own page the same way with `site_check` (eight widths) and
`web_capture`. Blocking time is the load phase only: first paint to
the first live frame.

| Page | Blocking time before | After, three runs |
|---|---|---|
| high tier | 2428 ms | 181, 145, 121 ms |
| low tier | 1823 ms | 128, 130, 115 ms |

Targets: LCP under 2.5 s met (text, 0.42 s). CLS under 0.05 met
(0.003 against 0.517 for a canvas sized by JS). Blocking time under
200 ms met on all six runs. These are software GL numbers: a real
GPU compiles faster, but nothing here was timed on one, so
re-measure on hardware before promising numbers to a client.

Trade-off: the scene goes live at about 4.2 s instead of 2.9 s on
Slow 4G, because the baked environment (about 213 KB brotli) must
arrive first. The poster covers that gap; the main thread stays free.

## Bake the environment

What blocked the main thread, found with a CPU profile and a trace:
- One 1.9 s commit task: `PMREMGenerator.fromScene` compiles the GGX
  prefilter shaders on first use, and software GL has no parallel
  compile. A smaller cube size did not help (three never goes below
  256). Fix: bake the prefiltered cube once and upload it as data.
- The first draw at full pixel ratio, about 400 ms in one task. Fix:
  draw at 0.5, step up two frames later.
- MSAA on a phone at pixel ratio 2 or more: off, the density hides
  edges.

The bake: the starter ships `public/env/room.bin`; the bake script is
not delivered and you cannot run it. The file holds mip levels 128 to
8 px of the prefiltered room lighting, six faces, RGBA half floats.
Level 0 is rebuilt from level 1 at load. To light with another
environment, ask the flow for a new bake. `src/lib/env.js` loads the
file and `src/scene.js` uses it.

Honest reading:
- Poster-first did not change LCP: Chrome skips low-entropy images
  (flat studio poster at 0.05 bits per pixel or less) as LCP
  candidates, so the headline is LCP either way. The poster's value
  is the first frame, the zero shift and the deferred three.js.
- The shift came from the naive canvas getting its height from JS.
- On the high tier the optimised page is heavier (UASTC maps are
  bigger than the jpgs). KTX2 buys GPU memory and no CPU decode of
  jpg, not bytes. The byte win is the low tier: 512 px assets (an
  earlier run measured 2.1 MB down to 1.8 MB).
- Lighthouse 13.8 mobile ran but is not usable here: SwiftShader
  frames never go idle, so TBT came out at minutes. Not reported.

## Behaviour proofs (checked in a real browser)

- Offscreen: 0 frames in 1.5 s with the hero scrolled away; resumes.
- Hidden tab: 0 frames while `document.hidden`.
- Route change, four cycles: before unmount 7 geometries and 14
  textures; after, 0 and 0, 0 canvases, context lost, 1 program
  record left by three. Remount works each time (new canvas).
- Pixel ratio: with a 240x180 canvas and 40 ms of fake cost it went
  1.25, 1.06, 0.90, 0.77, 0.75 (floor) in four steps.
- Four unit tests passed on the controller (step down, slow step up,
  hidden-tab gap ignored, lock after flapping). Recovery upward could
  not be shown in the browser: software GL never gets under budget.

## Code pattern

```js
// budget.js: EMA window, fast down, slow up, lock on flapping
if (avg > target * 1.3) setDpr(dpr * 0.85);           // 30 frames
else if (avg < target * 1.1 && ++calm > 120) setDpr(dpr * 1.08);
```

```js
// entry chunk has no three import
const tier = detectTier();
if (tier.name === 'poster') return;      // the poster is the page
await afterLcp();                        // PerformanceObserver + 150 ms
prefetch(glb, 'fetch'); prefetch(hdr, 'fetch');   // fetchpriority low
const { mountModel } = await import('./lib/model-scene.js');
await h.renderer.compileAsync(h.scene, h.camera);
canvas.classList.add('on'); poster.classList.add('off');
```

Teardown: stop loop, remove listeners, dispose geometry, materials,
textures, render targets, environment; `renderer.dispose()`;
`forceContextLoss()`; remove the canvas. Mount a NEW canvas next
time: a lost context cannot be reused.

## Tuned values

- Pixel ratio: cap by tier (low 1.25, high 2), floor 0.75, total
  pixel budget by tier; window 30 frames, down x0.85, up x1.08 after
  120 calm frames, lock after 3 flaps.
- Asset pipeline: meshopt `high`, quantize 14 bit position; colour in
  ETC1S (quality 170), normals and packed metal/roughness in UASTC
  with zstd and RDO 2. Lens and strap at 512 px. Result 2.9 MB full,
  1.5 MB phone, against 2.4 MB of gltf, bin and jpg.
- Colour space: data maps linear (`isSetKTX2SRGBTransferFunc:
  false`), colour sRGB. Wrong flags cost an afternoon [S39440].
- Transcoder served from `/basis/`, not a CDN.

## Canvas lifecycle, context loss, alternative

- Size the drawing buffer as CSS size times `devicePixelRatio`, capped
  at 2 on phones, and set the CSS size separately; otherwise the
  canvas is blurry on dense screens. [S45512][judgment]
- Resize with a `ResizeObserver` on the canvas parent, not
  `window.resize`; rebuild the buffer and the camera aspect once per
  change. [judgment]
- Do not scale a bitmap on every frame: scale with CSS transforms
  where you can, and draw layers to separate canvases. [S45513]
- Move heavy 2D drawing to an `OffscreenCanvas` in a worker when the
  main thread is busy; a context can be handed over once. [S812][S813]
- Pause the loop when the canvas is off screen (`IntersectionObserver`)
  or the tab is hidden; start it again on return. Cleanup: stop the
  loop, disconnect observers, remove listeners, dispose resources.
- WebGL context loss: call `preventDefault()` on `webglcontextlost`
  so the browser may restore it, and stop drawing. On
  `webglcontextrestored`, textures and buffers are invalid: recreate
  every resource, then restart. [S818][S45514] If it never returns,
  show the poster.
- Accessible alternative: the canvas is `aria-hidden` when it is
  decoration; when it shows facts, put them in text beside it and give
  the canvas `role="img"` and a label. Keyboard users never need the
  canvas to act. [judgment]

## Phone and reduced motion

Phone: low tier, a 512 px asset set, the baked environment, no
mirror floor, portrait framing from the bounding box, copy below the
object. Reduced motion or no WebGL or software GL: poster only, three
is never downloaded (force the tier in the address to check).
Intro animation is off under `prefers-reduced-motion`.

## Pitfalls hit

- ETC1S on packed metal/roughness turned a lens cream; on normals it
  blocked the leather. UASTC for those two. A cream lens glass still
  differs from the source: cause not found.
- Spreading the stage object (`{...stage}`) froze a copy of `dpr`;
  the budget loop read stale data and logged the same step forever.
- `afterLcp` lived in a file that imported three: the entry chunk
  carried 720 KB. Keep the entry file import-free.
- UASTC without zstd made the glb larger than the source.
- A flat poster is not an LCP candidate; do not promise LCP gains.
- Do not measure TBT over steady-state frames on software GL: frames
  after the first live one cost 100 to 150 ms there, a SwiftShader
  cost, not a page cost.
- A PMREM bake at start looked free on a laptop and cost 1.9 s here.

## Never-list and art check

Hero: one live 3D object with real PBR materials and a reflective
floor, scroll-driven orbit, staged copy (transform and opacity only),
grain on the ground. No cards, pills, icon grids, mock windows or
placeholder art. The text block under the hero is plain neutral copy
and is the weakest part. Next to the atlas tier-1 sites this page
would not sit among them: one product on a grey floor, no world.

## Sources

[S39216] Lusion. [S39218] Apple Siri. [S39440] ktx2-encoder.
[S39441] glTF Transform. [S39442] three.js r187 loaders.
[S39443] Lighthouse 13.8.
