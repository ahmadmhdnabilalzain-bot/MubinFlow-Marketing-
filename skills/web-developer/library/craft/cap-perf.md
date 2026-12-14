# Performance and loading choreography for a heavy WebGL hero

Verified: 2026-12-14

## Technique

Poster first, live scene behind it, budgeted by pixels. Start from
the starter `templates/cap-perf-starter/` (seed it with
`site_workspace`, then write your own scene and posters). Pieces:

1. `tier.js` classifies the GPU before three.js exists (poster, low,
   high; software GL gets the poster only).
2. The poster is the first paint. After LCP the scene chunk, the glb
   and the HDRI download together at low priority.
3. The canvas is created fresh, compiled with `compileAsync`, then
   cross-faded over the poster. Same fixed box: no layout shift.
4. `budget.js` trades pixel ratio for frame time while it plays.
5. `lifecycle.js` stops the loop offscreen and on a hidden tab, and
   frees everything on a route change.
6. Assets are prepared before they ship as meshopt geometry and KTX2
   textures (see Tuned values); `media_make` makes the posters.

## Evidence from the reference [S39216][S39218]

Lusion's bundle: `DPR = min(1.5, devicePixelRatio)`, a 2560x1440 pixel
cap, mobile width 812, one fixed canvas, webp textures. Apple's Siri
page: `preload="none"`, small and large sources by media query, media
paused off screen. The starter copies the idea (cap and budget pixels,
load nothing heavy before the first paint), not their code.

## Measured (lab, not field)

Chromium with CPU 4x and Slow 4G (1.6 Mbps, 150 ms), phone viewport
390x844 at DPR 2.625, median of 3, SwiftShader GL [S39443].
Check your own page the same way with `site_check` (eight widths)
and `web_capture`. TBT is the load phase only: first paint to the
first live frame.

| Page | LCP | CLS | TBT | Bytes | Scene live |
|---|---|---|---|---|---|
| before, high | 428 ms | 0.517 | 453 ms | 3.1 MB | 26.7 s |
| after, high | 424 ms | 0.003 | 495 ms | 4.3 MB | 28.8 s |
| before, low | 408 ms | 0.517 | 321 ms | 2.1 MB | 17.3 s |
| after, low | 420 ms | 0.003 | 339 ms | 1.8 MB | 16.2 s |

Targets: LCP under 2.5 s met (text, 0.42 s). CLS under 0.05 met
(0.003 against 0.517). TBT under 200 ms NOT met: 320 to 500 ms, one
long task of about 700 ms at first shader compile under software GL.
A real GPU compiles faster, so treat these as a worst case and
re-measure on hardware before promising numbers to a client.

Honest reading:
- Poster-first did not change LCP: Chrome skips low-entropy images
  (flat studio poster at 0.05 bits per pixel or less) as LCP
  candidates, so the headline is LCP either way. The poster's value
  is the first frame, the zero shift and the deferred three.js.
- The shift came from the naive canvas getting its height from JS.
- On the high tier the optimised page is heavier (UASTC maps are
  bigger than the jpgs). KTX2 buys GPU memory and no CPU decode of
  jpg, not bytes. The byte win is the low tier: 512 px assets and a
  procedural environment, 2.1 MB down to 1.8 MB and 17.3 s to 16.2 s.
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

## Phone and reduced motion

Phone: low tier, a 512 px asset set, RoomEnvironment (0 bytes), no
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
- Do not measure TBT over steady-state frames on software GL.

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
