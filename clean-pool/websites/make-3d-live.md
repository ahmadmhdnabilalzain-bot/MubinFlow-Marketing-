# Websites: live 3D with three.js, part 1

For a builder who has never used three.js and must reach the level of the
cases. Version 0.187.0. Every recipe here ran at 1440 x 900 and 390 x 844
with real models, and each picture was looked at. Full working pages are
in `docs/verification/clean-pool/make-3d-live/`; read them when a snippet
is not enough. Part 2 (`make-3d-live-2.md`): movement, shaders, WebGPU,
cost, phones, Arabic, clean-up.

Read first: `how-to-build.md` H5 is the short live-3D recipe and H8, H9,
H11, H12 hold here too. `how-to-move.md` M6 and M7 are the hand and the
camera. Nothing below changes them.

## D1. Before any code

1. The thing shown is the client's real thing (B16). Never a box, sphere
   or ring as the subject, and code never draws an object (B14).
2. A model you may use: the client's own, one made for them, or CC0.
   Keep its licence text beside the file.
3. Take live 3D only if the visitor turns, opens, walks or changes it.
   If they only watch, a film made in advance is lighter and richer.
4. Ask: what is it made of? Glass, metal, cloth, leather, liquid each
   need their own settings (D6) and their own light.

## D2. Set up, with no build step

```html
<script type="importmap">{"imports":{
"three":"./three/build/three.module.js",
"three/addons/":"./three/examples/jsm/"}}</script>
<section class="stage"><canvas role="img" aria-label="..." tabindex="0">
</canvas><div class="poster">...</div><div class="words">...</div></section>
<script type="module">import * as THREE from 'three';</script>
```
`.stage{position:relative;height:100svh}` and canvas and poster fill it
(`position:absolute;inset:0;width:100%;height:100%`). Words are real HTML
over the canvas with `pointer-events:none`. Serve over HTTP: modules and
models do not load from `file://`. In a bundled project import the same
paths and let it minify.

## D3. Scene, camera, lens

Three objects: a `Scene` (the things), a `PerspectiveCamera` (the eye),
a `WebGLRenderer` (draws the eye's view into the canvas).

```js
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true,
  powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, phone ? 1.5 : 2));
renderer.toneMapping = THREE.AgXToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
scene.background = new THREE.Color(token('--brand-ground')); // throws
const camera = new THREE.PerspectiveCamera(28, 1, 0.01, 50);
```
- The lens is the first number, the vertical angle. 22 to 30 is a long
  lens: a product keeps its true shape. 50 and over bends near parts;
  keep it for rooms and dives.
- Scale every model to a known height from its own `Box3`, centre it and
  stand it on y = 0. All light and camera figures below assume that.
- Frame by maths, not by hand-picked positions, so phones recompose:
```js
function frame(camera, target, radius, { fill = .78, lift = .25 } = {}) {
  const v = THREE.MathUtils.degToRad(camera.fov) / 2;
  const h = Math.atan(Math.tan(v) * camera.aspect);
  const d = radius / Math.sin(Math.min(v, h)) / (fill + .22);
  camera.position.set(target.x, target.y + d * lift, target.z + d);
  camera.lookAt(target);
}
```
- To keep words clear of the thing on a wide screen, slide the picture,
  do not turn the camera: `camera.setViewOffset(w,h,-w*.18,0,w,h)` puts
  the thing right of centre (positive moves it left); phone:
  `clearViewOffset()`.
- Draw only when something changed, and resize from the canvas box:
```js
let raf = 0;
const ask = () => { if (!raf) raf = requestAnimationFrame(tick); };
function tick() { raf = 0; const more = step?.(); draw(); if (more) ask(); }
new ResizeObserver(() => {
  const { clientWidth: w, clientHeight: h } = canvas;
  renderer.setSize(w, h, false);
  camera.aspect = w / h; camera.updateProjectionMatrix(); ask();
}).observe(canvas);
```

## D4. Real light: environment, key

Flat grey 3D is almost always missing an environment: metal and glass
have nothing to reflect. Two ways, both measured here:
- No file: `RoomEnvironment`, with H5's own exposure and key figures.
- A photographed studio (CC0 HDRI, 1k is enough; ours is 1.6 MB):
```js
const hdr = await new HDRLoader().loadAsync('studio.hdr');
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromEquirectangular(hdr).texture;
scene.environmentIntensity = .9;
hdr.dispose(); pmrem.dispose();
const key = new THREE.DirectionalLight(0xffe4c4, 2.2); // warm
key.position.set(-1.2, 2.6, 1.4);   // one side, above, in front
```
Loader: `three/addons/loaders/HDRLoader.js`. These figures go with that
HDRI and AgX; H5's go with its room. Do not mix the two sets.

Light for the mood, keeping one clear key:

| Look | env | key | key from |
|---|---|---|---|
| Product by day | .9 | 2.2 | front left, high |
| Glass and liquid | 1.0 | 1.6 | behind right, high |
| Cloth close-up | .55 | 2.6 | hard from one side |
| Evening, own glow | .25 | .7 | high, plus warm point lights |

A key from the side or behind shows texture and edges. The ground
is the brand's dark or warm ground, never pure white (B8).

## D5. Contact shadow

Without it the thing floats (C45).
```js
key.castShadow = true;
key.shadow.mapSize.setScalar(phone ? 1024 : 2048);
key.shadow.radius = 6; key.shadow.bias = -0.0002;
key.shadow.normalBias = .01;
Object.assign(key.shadow.camera, { left: -1.2, right: 1.2, top: 1.6,
  bottom: -1.2, near: .5, far: 8 }); // tight box = sharp shadow
const floor = new THREE.Mesh(new THREE.PlaneGeometry(20, 20),
  new THREE.ShadowMaterial({ opacity: .45 }));   // .3 on a light ground
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true;
model.traverse(o => { if (o.isMesh)
  o.castShadow = o.receiveShadow = true; });
```
Clear glass casts no shadow (`castShadow=false`); its liquid does.

## D6. Real materials

A GLB arrives with `MeshStandardMaterial`, or `MeshPhysicalMaterial` when
it uses glass, cloth sheen or clear coat. Change them by NAME:
`o.material.name`. Print the names first. Then look, because exports lie:
our camera's lens glass arrived as flat 0.8 grey and read as a white
plug. Fix:
`m.color.set(0x0a0d14); m.roughness = .03;`

**Metal.** `metalness=1`, `roughness` .2 polished, .3 brushed, .5 satin.
Its colour is the reflection tint. Needs the environment.

**Glass.** Physical material, `transmission=1`, `roughness=.04`,
`ior=1.5`, `thickness=.04` (model units), a faint
`attenuationColor` with `attenuationDistance=.6`. Behind it must be an
opaque `scene.background` (H5) and ideally a soft brand-toned gradient,
so the edges have something to bend:
```js
const card = document.createElement('canvas');
card.width = 4; card.height = 256;       // then draw a vertical gradient
const sweep = new THREE.CanvasTexture(card);  // dark, warm band, dark
sweep.colorSpace = THREE.SRGBColorSpace; scene.background = sweep;
```
**Liquid.** A second mesh inside the glass: `transmission` kept,
`ior=1.33`, `thickness` about its width (.25), casts the shadow.

**Cloth.** `roughness=.92`, `sheen=1`, `sheenRoughness=.6`, a pale
`sheenColor` (soft rim light), and a woven grain as `bumpMap` if the
model has none. Keep any glow low (`emissiveIntensity=.12`) or the weave
disappears. UVs vary wildly: ours span 8 x 3, so size the repeat from
the span: `bump.repeat.set(3 / spanU, 2 / spanV)`. A weave is a grain on
a real surface; it is not a drawing of a thing.

**Leather, rubber, painted parts.** Trust the maps in the file
(`map`, `normalMap`, `roughnessMap`); do not override roughness.

**Screens and lamps.** `emissive` plus `emissiveIntensity` 1 to 2. Over
that they burn to white.

## D7. GLB: load and compress

```js
const ktx2 = new KTX2Loader()
  .setTranscoderPath('three/examples/jsm/libs/basis/')
  .detectSupport(renderer);             // only if textures are KTX2
const gltf = await new GLTFLoader().setKTX2Loader(ktx2)
  .setMeshoptDecoder(MeshoptDecoder)    // only if meshopt
  .loadAsync('model.glb', e => { /* e.loaded / e.total */ });
ktx2.dispose();
```
The loader names the missing decoder in its error. Measured on our files:

| Lantern, same model | Bytes |
|---|---|
| raw | 1,402,244 |
| meshopt + WebP | 350,784 |
| Draco + WebP | 291,356 |
| meshopt + KTX2 | 385,780 |

Choose meshopt + WebP by default: small and no decoder files to host.
Draco is a little smaller and needs `DRACOLoader` and its decoder files.
KTX2 stays compressed in graphics memory, so use it for large textures on
phones; its transcoder is another 260 KB gzipped. Offer a phone file with
smaller textures (our camera: 3.0 MB full, 1.6 MB at 512).

## D8. Textures you add

- Colour maps: `colorSpace = THREE.SRGBColorSpace`. Data maps (normal,
  roughness, bump): `THREE.NoColorSpace`.
- Tiled: `wrapS = wrapT = THREE.RepeatWrapping`.
- Seen at an angle:
  `anisotropy = renderer.capabilities.getMaxAnisotropy()`.
- Size to what is seen: 1k for a product, 2k only for a close-up. Never
  4K (B22). `dispose()` what you replace.

## D9. Loading order and the first frame

1. HTML words, action and a poster first; they never wait for 3D (B27).
2. Then modules, light file, model. Show the real percentage on the
   poster if the file is over about 500 KB.
3. `await renderer.compileAsync(scene, camera)`, draw one frame, THEN
   hide the poster. This avoids a first-frame stall and a black flash.
4. Under `try`: any failure keeps the poster with plain words (D18, part
   2) and logs the error.
5. A page further down loads three only when its section comes near
   (`IntersectionObserver`, `rootMargin:'600px'`) with `import()`.
