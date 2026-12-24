# A captured real place (Gaussian splats)

Road: Spark (`@sparkjsdev/spark`), about 0.9 MB gzipped, MIT.

Tried: the library drawing 40,000 splats made in code. NOT tried: loading a
capture file (`.spz`, `.ply`) of a real place, so a page built on a client's
capture is not in the pool until one has been run and looked at.

Bundle one copy of three.js only: with two, the splats vanish and the
console says "Can not resolve #include <splatDefines>".

```js splat.js
import { SparkRenderer, SplatMesh } from '@sparkjsdev/spark';
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit } = stage('#10151c');
fit(8.5, 0);
scene.add(new SparkRenderer({ renderer: r }));
// With a real capture: new SplatMesh({ url: 'room.spz' })
const cloud = new SplatMesh({ constructSplats: (splats) => {
  const c = new THREE.Vector3(), s = new THREE.Vector3(.02, .02, .02);
  const q = new THREE.Quaternion(), col = new THREE.Color();
  for (let i = 0; i < 40000; i++) {
    const u = i / 40000 * Math.PI * 2 * 90, v = (i * .61803398875) % 1;
    const R = 1.4 + .5 * Math.cos(u * 3 / 90);
    c.set((R + .5 * Math.cos(v * 6.283)) * Math.cos(u),
      .5 * Math.sin(v * 6.283), (R + .5 * Math.cos(v * 6.283)) * Math.sin(u));
    col.setHSL(.08 + .5 * v, .5, .6);
    splats.pushSplat(c, s, q, .9, col);
  }
} });
scene.add(cloud);
await cloud.initialized; window.ready = true;
r.setAnimationLoop((ms) => {
  cloud.rotation.y = ms / 4000; r.render(scene, camera);
});
```
