# A moment: a perfume in glass, lit like evening

Invented business: a perfume blender in Sharjah. Concept: **evening light,
held in glass**. One bottle, a honed stone ledge, one warm lamp that follows
the pointer a little; words take the left, or the top on a phone. The bottle
is turned in code only as a stand-in: the client's own product model goes in
its place (`materials/models.md`), never a drawn one.

Materials: `materials/library.md` fetches the pins; copy what the page uses
to `fetched/` and the two fonts to `fonts/` beside it. Base: `stage.js`
(`code-3d-base.md`). Lighten them first (`code-lighten.md`). Run at 1440
and 390. Pins: `hdri:studio_small_03`, `tex:Travertine009`, Cormorant
Garamond and Amiri.

What made it cheap before it was right: stone washed grey by the studio
light (give the material its own `envMap` to turn that down), a flat orange
liquid (shade it dark at the foot), a white glare on the wall.

```html glass.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:H;src:url(fonts/cormorant.woff2)}
@font-face{font-family:A;src:url(fonts/amiri.woff2);size-adjust:130%;
  unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
*{margin:0;box-sizing:border-box}
body{font:400 17px/1.55 H,A,serif;background:#17120e;color:#f4e9da}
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
h1{font-weight:500;font-size:clamp(2.6rem,6vw,5.6rem);line-height:1.02;
  margin:6px 0 14px}
p{max-width:34ch}
@media(max-width:700px){.words{left:22px;right:22px;top:24px;transform:none;max-width:none}
  h1{font-size:2.6rem}}
</style>
<section class="stage">
  <picture><source media="(max-width:700px)" srcset="glass-still-390.jpg">
  <img src="glass-still-1440.jpg" alt="An amber perfume oil in a glass bottle on stone"></picture>
  <canvas aria-hidden="true"></canvas>
  <div class="words"><div class="eyebrow" lang="ar" dir="rtl"
    style="text-align:left">عطور وعود</div>
  <h1>Evening light, held in glass.</h1><p>Oils blended in small batches in Sharjah. Try them on skin before you choose.</p><a href="#more">Book a blending hour</a></div>
</section>
<section id="more" style="min-height:220vh;padding:12vh 6vw">
  <p>The rest of the page.</p></section>
<script type="module" src="glass.out.js"></script>
```

```js light.js
// a real studio as light, and real stone, from the pinned materials
import { HDRLoader } from 'three/addons/loaders/HDRLoader.js';
export async function room({ THREE, r, scene }, name, strength = 1) {
  const env = await new HDRLoader().loadAsync(`fetched/hdri/${name}.hdr`);
  env.mapping = THREE.EquirectangularReflectionMapping;
  scene.environment = env; scene.environmentIntensity = strength;
  r.toneMapping = THREE.AgXToneMapping; r.toneMappingExposure = 1.15;
}
export async function stone({ THREE }, x, y, tint = '#ffffff') {
  const load = new THREE.TextureLoader();
  const [map, normalMap, roughnessMap] = await Promise.all(
    ['Color', 'NormalGL', 'Roughness'].map((kind) => load.loadAsync(
      `fetched/tex/Travertine009/Travertine009_1K-JPG_${kind}.jpg`)));
  map.colorSpace = THREE.SRGBColorSpace;
  for (const t of [map, normalMap, roughnessMap]) {
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(x, y); t.anisotropy = 8;
  }
  return new THREE.MeshStandardMaterial({ map, normalMap, roughnessMap,
    color: tint });
}
```

```js glass.js
import { stage } from './stage.js';
import { room, stone } from './light.js';
const s = stage('#0d0907');
const { THREE, scene, camera, key, r, run, calm, canvas } = s;
await room(s, 'studio_small_03', 1.4);
const slab = new THREE.Mesh(new THREE.BoxGeometry(14, .5, 4),
  await stone(s, 5, 1.6, '#8a6a4a'));
slab.position.y = -.25; slab.receiveShadow = true;
const wall = new THREE.Mesh(new THREE.PlaneGeometry(16, 9),
  await stone(s, 4, 2.2, '#5a4230'));
wall.position.set(0, 3, -2); wall.receiveShadow = true;
// honed stone in deep shade. A material takes its own envMapIntensity only
// with its own envMap: without this the studio washes the stone grey
for (const m of [slab.material, wall.material]) {
  m.envMap = scene.environment; m.envMapIntensity = .06;
}
scene.add(slab, wall);
// the bottle: put the client's own model here
const profile = [[0, 0], [.62, 0], [.7, .06], [.7, 1.45], [.66, 1.62],
  [.5, 1.74], [.2, 1.8], [.18, 2.05], [.22, 2.08], [.22, 2.12], [0, 2.12]]
  .map(([x, y]) => new THREE.Vector2(x, y));
const bottle = new THREE.Mesh(new THREE.LatheGeometry(profile, 128),
  new THREE.MeshPhysicalMaterial({ transmission: 1, ior: 1.52,
    thickness: .35, roughness: .02, dispersion: 2, specularIntensity: 1,
    envMapIntensity: 1.6 }));
// the oil: drawn solid, dark at the foot and lit at the shoulder
const fill = new THREE.CylinderGeometry(.6, .6, 1.12, 96, 24);
const tone = [], deep = new THREE.Color('#3a0f00');
const lit = new THREE.Color('#e08a1c'), c = new THREE.Color();
for (let i = 0; i < fill.attributes.position.count; i++) {
  const y = fill.attributes.position.getY(i) / 1.12 + .5;
  tone.push(...c.lerpColors(deep, lit, y * y).toArray());
}
fill.setAttribute('color', new THREE.Float32BufferAttribute(tone, 3));
const oil = new THREE.Mesh(fill, new THREE.MeshPhysicalMaterial({
  vertexColors: true, roughness: .06, metalness: .35, clearcoat: 1,
  emissive: '#2a1000' }));
oil.position.y = .66;
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.33, .33, .46, 64),
  new THREE.MeshStandardMaterial({ color: '#c59b5f', metalness: 1,
    roughness: .26 }));
cap.position.y = 2.35; cap.castShadow = oil.castShadow = true;
const piece = new THREE.Group(); piece.add(bottle, oil, cap);
scene.add(piece);
// a warm pool on the wall behind, so the glass has something to bend
const lamp = new THREE.SpotLight('#ffa347', 110, 14, .55, 1, 1.6);
lamp.position.set(2.2, 4.6, 1.2); lamp.target.position.set(-.3, 1.2, -2);
scene.add(lamp, lamp.target);
key.color.set('#ffc98a'); key.intensity = 2.2; key.position.set(-4, 4.5, 2);
let aim = -4;
addEventListener('pointermove', (e) => {
  aim = -6 + e.clientX / innerWidth * 9;
});
const frame = () => {
  const wide = canvas.clientWidth > canvas.clientHeight;
  const far = wide ? 7.6 : 10;
  camera.position.set(0, 2.3, far); camera.lookAt(0, 1.2, 0);
  const w = canvas.clientWidth, h = canvas.clientHeight;
  camera.aspect = w / h;
  // the words take the left when wide and the top when tall
  camera.setViewOffset(w, h, wide ? -w * .2 : 0, wide ? 0 : -h * .16, w, h);
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false);
};
addEventListener('resize', frame); frame();
run(() => {
  if (!calm) key.position.x += (aim - key.position.x) * .04;
  r.render(scene, camera);
});
```
