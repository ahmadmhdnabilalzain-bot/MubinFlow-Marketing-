# three.js core: loaders, light, shadows, tiers, cleanup

Use when you write the scene by hand in three.js (or need to know what
R3F does underneath): loader set-up, colour and tone mapping, an
environment without a download, shadows, a quality tier, and releasing
memory. React patterns are in [R3F and drei](3d-r3f-patterns.md).

Verified: 2026-12-13. Code built and run on 2026-12-13 in Chrome for
Testing 158 with Playwright, SwiftShader software GL, three 0.187.0,
console clean. Frame rates are software numbers: compare, never quote.
[judgment]

## One loader for every model

Decision rule: build the `GLTFLoader` once, give it all three decoders,
and share it. Draco and KTX2 are WebAssembly workers; a loader per
model starts a decoder per model. [S502] The meshopt decoder is
required for `EXT_meshopt_compression`, the KTX2 loader for textures in
KTX2, and `detectSupport(renderer)` must run before the first texture
loads. [S500][S501]

```js
// One loader, built once, shared by every model on the page.
export function makeLoader(renderer, base = '/dec/') {
  const draco = new DRACOLoader().setDecoderPath(base + 'draco/');
  const ktx2 = new KTX2Loader().setTranscoderPath(base + 'basis/')
    .detectSupport(renderer);
  return new GLTFLoader().setDRACOLoader(draco)
    .setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
}
```

Default: decoders self-hosted under `/dec/`. Depart to a CDN path only
for a prototype. Trap: calling `detectSupport` after loading starts, or
forgetting the meshopt decoder: the file then fails with a message about
a missing extension, not about the decoder. [S500]

Measured with the four variants of one model: all four loaded and
rendered (8,832 triangles, 8 draw calls); see the pipeline file for the
load times. [judgment, measured here]

## Renderer settings that matter

- `setPixelRatio(Math.min(devicePixelRatio, cap))`: cap 2 on a laptop,
  1.5 on a phone tier, 1 on the low tier. A 3x phone screen at full
  ratio is nine times the pixels of the same screen at 1. [judgment]
- `powerPreference: 'high-performance'` on pages whose point is the 3D.
- `antialias: true` costs memory for multisampling; with a
  post-processing composer set it false and use SMAA (see post file).
  `WebGPURenderer` has `antialias` false by default. [S503]
- Colour: `ColorManagement` was enabled and `outputColorSpace` was
  `srgb` on a default renderer in 0.187.0 (read from the running page).
  Colour textures are sRGB, data maps linear; the glTF loader sets
  this. [judgment, measured here]
- Tone mapping: `AgXToneMapping`, `NeutralToneMapping` and
  `ACESFilmicToneMapping` all exist in 0.187.0. AgX gave a muted dish
  in the screenshot below, which is right for a filmic look and wrong
  for a restaurant that wants its saffron to read as saffron: use
  `NeutralToneMapping` for product colour fidelity, AgX for mood.
  [judgment, measured here]
- Shadow maps: `PCFSoftShadowMap` is removed in 0.187.0: setting it
  logs a warning and uses `PCFShadowMap`. [judgment, measured here]

## Light without downloads

Image-based light is what makes a PBR material look real. A
`RoomEnvironment` through `PMREMGenerator` costs no download and gives
neutral studio reflections; use an HDR file (compressed to KTX2 or a
small `.hdr`, under 1 MB) only when the reflections are the point (a
car body, glass). One key light with a fitted shadow frustum and the
environment is the default; more lights are a phone-tier cost.
[S503][judgment]

## Shadows: three ways, in cost order

1. Baked into the texture in Blender (free at run time).
2. A contact shadow plane under the object: a `ShadowMaterial`
   receiving one directional light's shadow, or drei's
   `ContactShadows`.
3. A real shadow map with the frustum fitted tight round the object
   (the code below uses 2 by 2 units, 1024 px). A default frustum of
   many units wastes the map's resolution.

## Materials: which class, and what each costs (ran)

Decision rule: `MeshStandardMaterial` for everything by default;
`MeshPhysicalMaterial` only on the hero, for clearcoat (car paint,
lacquer), sheen (fabric), iridescence or transmission (glass, liquid);
`MeshBasicMaterial` for unlit things such as halos and screens. Blender's
clearcoat, sheen and transmission inputs export as glTF extensions that
the glTF loader maps onto the physical material; transmission needs the
volume extension for thickness. [S515][judgment]

Typical starting values (judgment, then judge by eye in the environment
the page uses): glazed ceramic metalness 0, roughness 0.2 to 0.3;
matte plastic 0, 0.6; brushed steel metalness 1, roughness 0.3 to 0.4;
car paint metalness 0.6 to 0.9, roughness 0.3, clearcoat 1, clearcoat
roughness 0.03; glass transmission 1, ior 1.5, thickness 0.2 to 0.5,
roughness 0.05. [judgment]

The test renders one sphere filling a 1280 by 720 frame per family and
counts frames over 1.5 seconds after a warm-up pass (software GL, so
read the ratio): standard steel 12.6 frames a second, clearcoat paint
8.5 (about 1.5 times the cost), transmission glass 0.6 (about 20 times
the cost, because the scene is drawn once more into a texture for the
refraction). [judgment, measured here]

```js
import * as THREE from 'three';
import { RoomEnvironment }
  from 'three/addons/environments/RoomEnvironment.js';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.NeutralToneMapping;
document.body.append(renderer.domElement);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x15130f);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const cam = new THREE.PerspectiveCamera(35, innerWidth / innerHeight, .1, 50);
cam.position.set(0, 1.2, 4.2); cam.lookAt(0, .3, 0);

const M = {                                 // the three material families
  steel: new THREE.MeshStandardMaterial({ color: 0xd8d8dc,
    metalness: 1, roughness: 0.35 }),
  paint: new THREE.MeshPhysicalMaterial({ color: 0xb0121b, metalness: 0.7,
    roughness: 0.35, clearcoat: 1, clearcoatRoughness: 0.03 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0xffffff, transmission: 1,
    thickness: 0.4, ior: 1.5, roughness: 0.05, metalness: 0 }),
};
const gltf = await new GLTFLoader().loadAsync('/dish.glb'); // supplied
const balls = Object.values(M).map((m, i) => {
  const b = gltf.scene.clone();
  b.traverse((o) => { if (o.isMesh) o.material = m; });
  b.position.set(i * 1.5 - 1.5, 0.6, 0); scene.add(b); return b; });
const floor = new THREE.Mesh(new THREE.PlaneGeometry(8, 8),
  new THREE.MeshStandardMaterial({ color: 0x3a3228, roughness: 0.8 }));
floor.rotation.x = -Math.PI / 2; scene.add(floor);

// Cost of each family: one model filling the frame, frames counted.
const keys = Object.keys(M);
async function cost(name, ms = 1500) {
  balls.forEach((b, i) => { b.visible = keys[i] === name;
    b.position.set(0, 0.6, 0); });
  cam.position.set(0, 0.6, 1.9); cam.lookAt(0, 0.6, 0);
  for (let i = 0; i < 10; i++) renderer.render(scene, cam);   // compile
  let n = 0; const t0 = performance.now();
  await new Promise((res) => renderer.setAnimationLoop(() => {
    renderer.render(scene, cam); n++;
    if (performance.now() - t0 > ms) res(); }));
  return +(1000 * n / (performance.now() - t0)).toFixed(1);   // frames/s
}
const report = {};
for (const k of keys) await cost(k, 500);          // first pass: warm
for (const k of keys) report[k] = await cost(k);
renderer.setAnimationLoop(null);
balls.forEach((b, i) => { b.visible = true;
  b.position.set(i * 1.5 - 1.5, 0.6, 0); });
cam.position.set(0, 1.2, 4.2); cam.lookAt(0, .3, 0);
renderer.render(scene, cam);
report.calls = renderer.info.render.calls;
window.__report = report; window.__ready = true;
```

Default: no transmission on a page that must run on phones. Fake glass
with a `MeshPhysicalMaterial` at `opacity` 0.25 to 0.4, `transparent`,
full specular reflection from the environment, and a dark rim, or bake
it into the model's texture. Depart to real transmission for one hero
object on a laptop-and-above tier that you switch off on the low tier.
Trap: a glass dome over every dish: each transmissive object adds to
that cost, and transmissive objects do not show through each other.
[S515][judgment]

## Quality tier and cleanup (built and run)

`tierHint` reads facts the browser gives for free (`deviceMemory` is
Chromium only, `hardwareConcurrency`, the maximum texture size) and
picks pixel ratio, shadows and post. Measure the real frame time after
load and step down, see the post file. `disposeTree` releases geometry,
materials and textures; the report printed memory counts.

```js
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { RoomEnvironment }
  from 'three/addons/environments/RoomEnvironment.js';

// Tier from facts the browser gives for free, then a 20-frame probe.
export function tierHint(gl) {
  const mem = navigator.deviceMemory ?? 4;            // Chromium only
  const cores = navigator.hardwareConcurrency ?? 4;
  const max = gl.getParameter(gl.MAX_TEXTURE_SIZE);
  if (mem <= 2 || cores <= 2 || max < 4096) return 'low';
  return mem >= 8 && cores >= 8 ? 'high' : 'mid';
}
export const TIERS = { low: { dpr: 1, shadows: false, post: false },
  mid: { dpr: 1.5, shadows: true, post: false },
  high: { dpr: 2, shadows: true, post: true } };

const renderer = new THREE.WebGLRenderer({ antialias: true,
  powerPreference: 'high-performance' });
const tier = tierHint(renderer.getContext());
renderer.setPixelRatio(Math.min(devicePixelRatio, TIERS[tier].dpr));
renderer.setSize(innerWidth, innerHeight);
renderer.toneMapping = THREE.AgXToneMapping;
renderer.shadowMap.enabled = TIERS[tier].shadows;
renderer.shadowMap.type = THREE.PCFShadowMap;  // PCFSoft is gone in r187
document.body.append(renderer.domElement);

const scene = new THREE.Scene(); scene.background = new THREE.Color(0x15130f);
const pmrem = new THREE.PMREMGenerator(renderer);   // env without a download
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.6;
const cam = new THREE.PerspectiveCamera(40, innerWidth / innerHeight, .1, 50);
cam.position.set(0, 1.1, 2.3); cam.lookAt(0, .1, 0);
const sun = new THREE.DirectionalLight(0xfff1dc, 2.2);
sun.position.set(1.5, 3, 1);
sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -1, right: 1, top: 1, bottom: -1,
  near: 0.5, far: 6 });                  // fit the frustum to the dish
sun.shadow.bias = -0.0005; scene.add(sun);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 6),
  new THREE.ShadowMaterial({ opacity: 0.35 }));
floor.rotation.x = -Math.PI / 2; floor.position.y = -0.1;
floor.receiveShadow = true; scene.add(floor);

renderer.render(scene, cam);
const base = { ...renderer.info.memory };
const gltf = await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder)
  .loadAsync('/dish.glb');
gltf.scene.traverse((o) => { if (o.isMesh) o.castShadow = true; });
scene.add(gltf.scene);

// Everything a scene owns, released on leave. Counts prove it.
export function disposeTree(root) {
  root.traverse((o) => { if (!o.isMesh) return; o.geometry.dispose();
    for (const m of [].concat(o.material)) { for (const v of Object.values(m))
      if (v && v.isTexture) v.dispose(); m.dispose(); } });
}
renderer.setAnimationLoop((t) => { gltf.scene.rotation.y = t / 4000;
  renderer.render(scene, cam); });
await new Promise((r) => setTimeout(r, 1500));
const before = { ...renderer.info.memory };
if (!location.search.includes('keep')) {   // ?keep: leave it for a look
  renderer.setAnimationLoop(null); scene.remove(gltf.scene);
  disposeTree(gltf.scene); renderer.render(scene, cam);
}
window.__report = { tier, base, before, after: { ...renderer.info.memory },
  cs: [THREE.ColorManagement.enabled, renderer.outputColorSpace],
  shadow: renderer.shadowMap.enabled };
window.__ready = true;
```

Result: tier `mid` on this machine; before the model 3 geometries and 5
textures were held, with the model 6 and 7, and after `disposeTree`
3 and 5 again, so the model left nothing behind. [judgment, measured
here] Without `disposeTree` nothing frees those objects when the scene is
removed, so an app that mounts the scene on every route change must
dispose on unmount (R3F disposes what it created, not what you loaded
and kept in a cache). [judgment]

## Pitfalls

- `scene.updateMatrixWorld()` before a raycast or a bounding box when no
  frame has rendered yet: world matrices are identity until the first
  render. [judgment, measured here]
- The render loop must use a time delta, not a per-frame step, or the
  scene runs at double speed on a 120 Hz screen. [S504]
- `renderer.info.render.calls` is read after a frame; the counts reset
  each frame by default.
- A fixed-size canvas (`setSize(600, 400)`) in a flex box never grows;
  size from the container and listen to `ResizeObserver`.

## Quality gate

- One loader, decoders self-hosted, `detectSupport` before loads.
- Pixel ratio capped; tier chosen; shadows only where the tier allows.
- `disposeTree` on leave, proven by memory counts in the build log.
- Tone mapping chosen on a colour-critical image, not by default.

## Choosing

- **Plain three.js**: one canvas and no shared page state; fewest
  moving parts. **React Three Fiber**: price, basket or language state
  drives the scene.
- **Shadows**: baked first; one real shadow map on a laptop tier with a
  single object; none on phones.
- **Transmission and heavy materials**: one hero on a laptop tier, never
  a menu of many dishes.
- Decide by whether page state drives the scene, then by the tier.
  [judgment]

## Fits and does not fit

Fits: hand-built scenes, one canvas, no React state to share. Does not
fit: a page whose price, basket or language state drives the scene (use
R3F). Real shadow maps fit a laptop tier with one object, not a phone
tier; transmission fits one hero on a laptop, not a menu of dishes.
