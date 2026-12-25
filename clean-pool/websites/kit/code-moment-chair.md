# A moment: walk round it before you order

Invented business: a furniture workshop in Ras Al Khaimah. Concept: **walk
round it before you order**. The piece stands on a plain ground with its own
shadow and turns under the hand; it coasts after a flick and rests. The
chair is a library prop standing in for the client's own piece: a prop is
never the subject of a real page (`materials/models.md`).

Materials: `materials/library.md` fetches the pins; copy what the page uses
to `fetched/` and the two fonts to `fonts/` beside it. Base: `stage.js`
(`code-3d-base.md`). Lighten them first (`code-lighten.md`). Run at 1440
and 390. Pins: `hdri:studio_small_08`, `model:modern_arm_chair_01`, Jost
and Vazirmatn. `light.js` is in `code-moment-glass.md`.

```html chair.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:H;src:url(fonts/jost.woff2)}
@font-face{font-family:A;src:url(fonts/vazir.woff2);size-adjust:105%;
  unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
*{margin:0;box-sizing:border-box}
body{font:400 17px/1.55 H,A,serif;background:#ddd5c8;color:#2a241c}
.stage{position:relative;height:100svh;overflow:hidden}
.stage picture img,.stage canvas{position:absolute;inset:0;width:100%;
  height:100%;object-fit:cover}
canvas{opacity:0}
canvas.ready{opacity:1}
.words{position:absolute;pointer-events:none;left:6vw;top:50%;transform:translateY(-50%);max-width:36vw}
.words a{pointer-events:auto;display:inline-block;margin-top:22px;
  padding:13px 24px;border:1px solid currentColor;color:inherit;
  text-decoration:none;min-height:48px}
.eyebrow{font-size:1.25rem;opacity:.85}
h1{font-weight:300;font-size:clamp(2.6rem,6vw,5.6rem);line-height:1.02;
  margin:6px 0 14px}
p{max-width:34ch}
@media(max-width:700px){.words{left:22px;right:22px;top:24px;transform:none;max-width:none}
  h1{font-size:2.6rem}}
</style>
<section class="stage">
  <picture><source media="(max-width:700px)" srcset="chair-still-390.jpg">
  <img src="chair-still-1440.jpg" alt="An oak armchair with black leather seat"></picture>
  <canvas aria-hidden="true"></canvas>
  <div class="words"><div class="eyebrow" lang="ar" dir="rtl"
    style="text-align:left">ورشة الغاف</div>
  <h1>Walk round it before you order.</h1><p>Oak and leather, made to order in Ras Al Khaimah. Drag the chair to turn it.</p><a href="#more">Ask for a price</a></div>
</section>
<section id="more" style="min-height:220vh;padding:12vh 6vw">
  <p>The rest of the page.</p></section>
<script type="module" src="chair.out.js"></script>
```

```js chair.js
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js';
import { stage } from './stage.js';
import { room } from './light.js';
const s = stage('#ddd5c8');
const { THREE, scene, camera, key, r, run, calm, canvas } = s;
await room(s, 'studio_small_08', .9);
const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40),
  new THREE.ShadowMaterial({ opacity: .22 }));
floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; scene.add(floor);
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const model = (await loader.loadAsync('fetched/chair.glb')).scene;
const box = new THREE.Box3().setFromObject(model);
const mid = box.getCenter(new THREE.Vector3());
const scale = 2 / box.getSize(new THREE.Vector3()).y;
model.position.set(-mid.x, -box.min.y, -mid.z).multiplyScalar(scale);
model.scale.setScalar(scale);
model.traverse((o) => { o.castShadow = o.receiveShadow = true; });
const piece = new THREE.Group(); piece.add(model); scene.add(piece);
piece.rotation.y = .6;
key.position.set(-2.5, 6, 3.5); key.shadow.radius = 5;
Object.assign(key.shadow.camera,
  { left: -3, right: 3, top: 3, bottom: -3 });
let spin = 0, last = 0, held = false;
canvas.style.touchAction = 'pan-y'; // a finger can still scroll the page
canvas.addEventListener('pointerdown', (e) => {
  held = true; last = e.clientX; canvas.setPointerCapture(e.pointerId);
});
for (const end of ['pointerup', 'pointercancel']) {
  canvas.addEventListener(end, () => { held = false; });
}
canvas.addEventListener('pointermove', (e) => {
  if (!held) return;
  spin = (e.clientX - last) * .009; last = e.clientX;
  piece.rotation.y += spin;
});
const frame = () => {
  const w = canvas.clientWidth, h = canvas.clientHeight, wide = w > h;
  camera.aspect = w / h; camera.fov = 28;
  camera.position.set(0, 2.5, wide ? 7.2 : 11); camera.lookAt(0, .95, 0);
  camera.setViewOffset(w, h, wide ? -w * .2 : 0, wide ? 0 : -h * .19, w, h);
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false);
};
addEventListener('resize', frame); frame();
run(() => {
  // it coasts after a flick, then rests; nothing moves by itself
  if (!held && !calm) { piece.rotation.y += spin; spin *= .95; }
  r.render(scene, camera);
});
```
