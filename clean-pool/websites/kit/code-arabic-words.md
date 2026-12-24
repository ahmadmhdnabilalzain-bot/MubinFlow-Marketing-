# Arabic words with depth

Road: our `vector-kit` shapes the letters at build time (they join as
they must), three.js gives the outline its body. Never pass Arabic to
three.js `TextGeometry`: it was not tried here and is not in the kit.

Run once at build time: `node --import tsx ar3d-make.js`.
The path to `packages/` assumes a folder two levels below the repository root.

```js ar3d-make.js
// run once at build time: HarfBuzz joins the Arabic, we keep its outline
import fs from 'node:fs';
import { outlineText }
  from '../../packages/vector-kit/src/index.ts';
const out = await outlineText('noto-kufi-arabic-bold', 'أهلاً وسهلاً', 200);
fs.writeFileSync(new URL('ar3d.json', import.meta.url),
  JSON.stringify({ d: out.d }));
console.log(out.glyphs, out.d.length);
```

```js ar3d.js
// Arabic words with depth: outline from vector-kit, body from three.js
import { SVGLoader } from 'three/addons/loaders/SVGLoader.js';
import { stage } from './stage.js';
import word from './ar3d.json';
const { THREE, r, scene, camera, fit } = stage('#1c1a17');
fit(9, 0);
// a phone: step back until the whole line shows. It must run after every
// resize, after the stage's own, or a moving address bar crops the words
const back = () => {
  // the stage already holds the width; this adds the margin the words need
  if (camera.aspect < .8) camera.position.multiplyScalar(1.5);
};
addEventListener('resize', back); back();
const svg = new SVGLoader().parse(
  `<svg xmlns="http://www.w3.org/2000/svg"><path d="${word.d}"/></svg>`);
const shapes = svg.paths.flatMap((p) => SVGLoader.createShapes(p));
const geo = new THREE.ExtrudeGeometry(shapes, { depth: 60, curveSegments: 10,
  bevelEnabled: true, bevelSize: 2.5, bevelThickness: 5, bevelSegments: 3 });
geo.center(); geo.computeBoundingBox();
const k = 6 / (geo.boundingBox.max.x * 2);
geo.scale(k, -k, -k); // SVG's y points down
const words = new THREE.Mesh(geo, new THREE.MeshPhysicalMaterial({
  color: '#c9a46a', metalness: 1, roughness: .28 }));
words.castShadow = true; scene.add(words);
r.setAnimationLoop((ms) => {
  words.rotation.y = Math.sin(ms / 2200) * .35; r.render(scene, camera);
});
```
