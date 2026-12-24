# Post-processing, instancing, level of detail and frame budgets

Use when a scene looks flat and you reach for bloom, or when it looks
rich and runs hot. Effects are bought with frame time; this file says
what to buy, how to step down on a weak phone, and how to draw many
things cheaply. Jank tracing and CSS budgets: [scroll and frame
budgets](../../frameworks/scroll-and-frame-budgets.md).

Verified: 2026-12-13. Built and run on 2026-12-13 in Chrome for Testing
158 (Playwright, SwiftShader software GL, 1280 by 720) with three
0.187.0 and postprocessing 6.39.6 (licence: Zlib). Software GL is slow
and triangle bound; the ratios between runs are the finding, not the
absolute rates. [judgment]

## Post-processing: what to buy

Decision rule: add one effect at a time, measure, keep it if the still
frame is visibly better and the lowest tier holds 30 frames a second
with it. Default stack for a premium product or food scene: tone
mapping, a light bloom on emissive and highlights only, SMAA, a faint
vignette. Depart to nothing at all on the low tier. Skip depth of
field, motion blur, ambient occlusion and screen-space reflections
unless the object is the hero and a phone tier is switched off.
[judgment]

Set up the renderer for post processing as the library asks: no
antialias, no stencil, no depth on the renderer, because the composer
owns them; `powerPreference: 'high-performance'`. The composer uses
8-bit sRGB buffers by default; ask for `HalfFloatType` when bloom needs
real highlights above 1.0. [S521]

## Adaptive resolution (ran)

The strongest single lever on a weak GPU is the pixel count. The
controller below averages the frame time over 30 frames, steps the
pixel ratio down in quarters when the average is over 24 ms, steps it
up when under 12 ms, and logs each change. In the run, on software GL
with bloom, SMAA, vignette and tone mapping, it stepped 1.5 to 1.25 to
1 to 0.75 to 0.5 and the page frame rate went from 6 to about 30 frames
a second after about 16 seconds; the first window averaged 134 ms a
frame, the last 69 ms.
[judgment, measured here] Add hysteresis in production (never step up
twice in 10 seconds) or the ratio will oscillate, and never step below
0.5, where text-like detail fails. [judgment]

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { EffectComposer, RenderPass, EffectPass, BloomEffect,
  SMAAEffect, VignetteEffect, ToneMappingEffect, ToneMappingMode }
  from 'postprocessing';

const renderer = new THREE.WebGLRenderer({ powerPreference: 'high-performance',
  antialias: false, stencil: false, depth: false });   // composer owns them
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x111114);
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 50);
cam.position.set(0, 1.2, 2.4); cam.lookAt(0, .1, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 1.8));
const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync('/dish.glb'); scene.add(gltf.scene);

const composer = new EffectComposer(renderer, { multisampling: 0,
  frameBufferType: THREE.HalfFloatType });             // HDR buffer, no MSAA
composer.addPass(new RenderPass(scene, cam));
const bloom = new BloomEffect({ intensity: 0.6, luminanceThreshold: 0.9,
  mipmapBlur: true });
composer.addPass(new EffectPass(cam, bloom, new SMAAEffect(),
  new VignetteEffect({ darkness: 0.5 }),
  new ToneMappingEffect({ mode: ToneMappingMode.AGX })));

// Adaptive resolution: step the pixel ratio from measured frame time.
export function adaptive(composer, { min = 0.5, max = 1.5, step = 0.25,
  slowMs = 24, fastMs = 12, frames = 30 } = {}) {
  let scale = max, acc = 0, n = 0, last = performance.now(); const log = [];
  return () => {
    const now = performance.now(); acc += now - last; last = now;
    if (++n < frames) return;
    const avg = acc / n; acc = 0; n = 0;
    const next = avg > slowMs ? Math.max(min, scale - step)
      : avg < fastMs ? Math.min(max, scale + step) : scale;
    if (next !== scale) { scale = next; composer.getRenderer()
      .setPixelRatio(scale); composer.setSize(innerWidth, innerHeight);
      log.push({ avg: +avg.toFixed(1), scale }); }
    window.__scale = scale; window.__log = log;
  };
}
const tick = adaptive(composer);
renderer.setAnimationLoop((t) => { gltf.scene.rotation.y = t / 4000;
  composer.render(); tick(); });
await new Promise((r) => setTimeout(r, 12000));
window.__report = { scale: window.__scale, log: window.__log,
  calls: renderer.info.render.calls, passes: composer.passes.length };
window.__ready = true;
```

Because the loop here stopped at 0.5 and the scene was still slow, the
real fix on such a device is the tier: switch post off, not only the
resolution. The order of sacrifice is: shadows, post-processing, then
resolution, then triangles. [judgment]

## Many things: instancing and level of detail (ran)

Decision rule: ten identical objects or fewer, plain meshes; more than
ten sharing one geometry, `InstancedMesh`; thousands with different
geometry, `BatchedMesh` or a merged mesh; far objects, `LOD`.
[judgment]

Run result with 2,000 tori of 768 triangles each: separate meshes drew
1,720 calls after culling, one instanced mesh drew 1 call; the software
rasteriser stayed triangle bound (5.8 against 4.5 frames a second), so
read the call counts, not the rates, on that machine. `THREE.LOD` with
levels at 0, 15 and 35 units returned level 0 at distance 5, 1 at 25
and 2 at 60. [judgment, measured here]

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x111114);
const cam = new THREE.PerspectiveCamera(50, innerWidth / innerHeight, .1, 200);
cam.position.set(0, 14, 28); cam.lookAt(0, 0, 0);
scene.add(new THREE.HemisphereLight(0xffffff, 0x223, 2));
const N = 2000;
const gltf = await new GLTFLoader().loadAsync('/item.glb');   // supplied
const geo = gltf.scene.getObjectByProperty('isMesh', true).geometry;
const mat = new THREE.MeshStandardMaterial({ roughness: .5 });
const out = {};

// A: N separate meshes = N draw calls.
const A = new THREE.Group();
for (let i = 0; i < N; i++) { const m = new THREE.Mesh(geo, mat);
  m.position.set(i % 50 - 25, 0, Math.floor(i / 50) - 20); A.add(m); }
// B: one InstancedMesh = 1 draw call, per-instance colour and matrix.
const B = new THREE.InstancedMesh(geo, mat, N);
const d = new THREE.Object3D(); const c = new THREE.Color();
for (let i = 0; i < N; i++) {
  d.position.set(i % 50 - 25, 0, Math.floor(i / 50) - 20);
  d.updateMatrix(); B.setMatrixAt(i, d.matrix);
  B.setColorAt(i, c.setHSL(i / N, .6, .5)); }
B.instanceMatrix.needsUpdate = true; B.frustumCulled = false;
// C: LOD, one level per file the model was supplied at.
const lod = new THREE.LOD();
for (const [url, dist] of [['/item.glb', 0], ['/item-mid.glb', 15],
  ['/item-low.glb', 35]]) {
  const level = await new GLTFLoader().loadAsync(url);
  lod.addLevel(level.scene, dist); }
lod.position.set(0, 1, 0);

async function measure(obj, label, ms = 1500) {
  scene.add(obj); let n = 0; const t0 = performance.now();
  await new Promise((res) => { renderer.setAnimationLoop(() => {
    renderer.render(scene, cam);
    n++; if (performance.now() - t0 > ms) res(); }); });
  out[label] = { calls: renderer.info.render.calls,
    tris: renderer.info.render.triangles,
    fps: +(n / ((performance.now() - t0) / 1000)).toFixed(1) };
  scene.remove(obj);
}
await measure(A, 'meshes'); await measure(B, 'instanced');
scene.add(lod); out.lodLevels = lod.levels.length;
for (const z of [5, 25, 60]) { cam.position.set(0, 1, z);
  cam.lookAt(0, 1, 0); lod.update(cam);
  renderer.render(scene, cam); out['lod@' + z] = lod.getCurrentLevel(); }
window.__report = out; window.__ready = true;
```

Trap: an instanced mesh is culled as one object, so instances far from
its own bounding sphere can vanish when the camera turns; set
`frustumCulled = false` (as above) or recompute the bounding sphere
after writing the matrices. [judgment]

## Budgets in the build

Put these in the build log and fail the build over them: triangles,
draw calls, `renderer.info.memory.geometries` and `textures` after the
scene settles, texture bytes, the compressed model size, the transfer
size of the engine script. The `check-glb-budget.mjs` script covers the
file side; the page side is `renderer.info`. A byte figure among them is an
aim: fail on a file
left unoptimised or a measured stutter, never on size alone. [judgment]

## Quality gate

- Each effect has a still before and after in the build log.
- The adaptive controller has a floor, hysteresis and a log.
- A low tier exists with post and shadows off, and was opened.
- Draw calls and triangles printed and inside budget.

## Choosing

- **Bloom and tone mapping only**: a hero product scene. The cheap pair
  that changes the look most; near alternative, a baked glow in the
  texture, which costs nothing at runtime and wins on weak phones.
- **Depth of field or screen-space effects**: a laptop tier showpiece
  only; wrong for a phone tier, where one extra pass can cost the
  frame budget. Drop them first when the ladder drops a rung.
- **Adaptive resolution**: every live scene; it lowers the render size
  before the frame rate falls and keeps the look better than cutting
  effects.
- **Instancing**: many copies of one shape (dozens or more); for ten
  objects or fewer it adds code and saves nothing.
- Decide by the tier first, the effect second. [judgment]

## Fits and does not fit

Fits: bloom and tone mapping on hero product scenes; adaptive
resolution on every live scene. Does not fit: depth of field or
screen-space effects on a phone tier; instancing for ten objects or
fewer.
