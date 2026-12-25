# A moment: a name that stands proud of the stone

Invented business: a stone mason in Al Ain. Concept: **we cut names that cast
shadows**. Bronze Arabic letters on a travertine wall; the sun crosses with
the pointer and the shadows swing. The words are the picture because the
trade is lettering: elsewhere, a 3D word needs the same reason.

Materials: `materials/library.md` fetches the pins; copy what the page uses
to `fetched/` and the two fonts to `fonts/` beside it. Base: `stage.js`
(`code-3d-base.md`). Lighten them first (`code-lighten.md`). Run at 1440
and 390. Pins: `hdri:brown_photostudio_02`, `tex:Travertine009`, Libre
Caslon Text and Noto Naskh Arabic. `light.js` is in `code-moment-glass.md`.
The letters are shaped at build time (they join as they must):
`node --import tsx name-make.js`, in a folder two levels below the root.

```html name.html
<!doctype html><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<style>
@font-face{font-family:H;src:url(fonts/caslon.woff2)}
@font-face{font-family:A;src:url(fonts/naskh.woff2);size-adjust:122%;
  unicode-range:U+0600-06FF,U+FB50-FDFF,U+FE70-FEFF}
*{margin:0;box-sizing:border-box}
body{font:400 17px/1.55 H,A,serif;background:#b7a58c;color:#2b2014}
.stage{position:relative;height:100svh;overflow:hidden}
.stage picture img,.stage canvas{position:absolute;inset:0;width:100%;
  height:100%;object-fit:cover}
canvas{opacity:0}
canvas.ready{opacity:1}
.words{position:absolute;pointer-events:none;left:0;right:0;bottom:7vh;text-align:center;display:flex;flex-direction:column;align-items:center}
.words a{pointer-events:auto;display:inline-block;margin-top:22px;
  padding:13px 24px;border:1px solid currentColor;color:inherit;
  text-decoration:none;min-height:48px}
.eyebrow{font-size:1.25rem;opacity:.85}
h1{font-weight:700;font-size:clamp(2.6rem,6vw,5.6rem);line-height:1.02;
  margin:6px 0 14px}
p{max-width:34ch}
@media(max-width:700px){.words{left:22px;right:22px;bottom:5vh}
  h1{font-size:2.6rem}}
</style>
<section class="stage">
  <picture><source media="(max-width:700px)" srcset="name-still-390.jpg">
  <img src="name-still-1440.jpg" alt="The word for stone, standing proud of a travertine wall"></picture>
  <canvas aria-hidden="true"></canvas>
  <div class="words"><div class="eyebrow" lang="ar" dir="rtl"
    style="text-align:center">بيت النقش على الصخر</div>
  <h1>We cut names that cast shadows.</h1><p>Lettering in stone for homes and shopfronts, cut in Al Ain.</p><a href="#more">Send us your name</a></div>
</section>
<section id="more" style="min-height:220vh;padding:12vh 6vw">
  <p>The rest of the page.</p></section>
<script type="module" src="name.out.js"></script>
```

```js name-make.js
// run once at build time: HarfBuzz joins the Arabic, we keep its outline
import fs from 'node:fs';
import { outlineText }
  from '../../packages/vector-kit/src/index.ts';
const out = await outlineText('noto-kufi-arabic-bold', 'الحجر', 200);
fs.writeFileSync(new URL('name.json', import.meta.url),
  JSON.stringify({ d: out.d }));
```

```js name.js
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { stage } from './stage.js';
import { room, stone } from './light.js';
import word from './name.json';
const s = stage('#b7a58c');
const { THREE, scene, camera, key, r, run, calm, canvas } = s;
await room(s, 'brown_photostudio_02', .45);
const wall = new THREE.Mesh(new THREE.PlaneGeometry(24, 40),
  await stone(s, 5, 8.6, '#d9cbb4'));
wall.receiveShadow = true; scene.add(wall);
const svg = new SVGLoader().parse(
  `<svg xmlns="http://www.w3.org/2000/svg"><path d="${word.d}"/></svg>`);
const geo = new THREE.ExtrudeGeometry(
  svg.paths.flatMap((p) => SVGLoader.createShapes(p)), { depth: 34,
    curveSegments: 16, bevelEnabled: true, bevelSize: 1.6,
    bevelThickness: 3, bevelSegments: 4 });
geo.center(); geo.computeBoundingBox();
const k = 6 / (geo.boundingBox.max.x * 2);
geo.scale(k, -k, -k); geo.computeBoundingBox(); // SVG's y points down
// bronze letters fixed proud of the stone, as a mason fits them
const cut = new THREE.MeshStandardMaterial({ color: '#8a6232',
  metalness: 1, roughness: .34 });
const words = new THREE.Mesh(geo, cut);
words.position.z = .12 - geo.boundingBox.min.z;
words.castShadow = words.receiveShadow = true; scene.add(words);
Object.assign(key.shadow.camera,
  { left: -6, right: 6, top: 4, bottom: -4, far: 30 });
key.shadow.mapSize.set(2048, 2048); key.shadow.radius = 3;
key.shadow.bias = -.0004; key.color.set('#ffdfb0'); key.intensity = 3.4;
let sun = .2; // 0 morning, 1 evening
addEventListener('pointermove', (e) => { sun = e.clientX / innerWidth; });
const frame = () => {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  const wide = w > h;
  camera.aspect = w / h; camera.fov = 32;
  camera.position.set(0, -1.2, wide ? 13.5 : 7.4 / (w / h) * 1.8);
  camera.lookAt(0, 0, 0);
  camera.setViewOffset(w, h, 0, wide ? h * .2 : h * .16, w, h);
  r.setPixelRatio(Math.min(devicePixelRatio, 2)); r.setSize(w, h, false);
};
addEventListener('resize', frame); frame();
let x = -5;
run((ms) => {
  const to = calm ? -4 : -6 + sun * 12;
  x += (to - x) * .05;
  key.position.set(x, 4.2, 2.6);
  r.render(scene, camera);
});
```
