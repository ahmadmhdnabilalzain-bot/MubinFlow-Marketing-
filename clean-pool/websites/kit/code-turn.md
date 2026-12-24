# Turned by hand, and scenes that answer the pointer

Road for turning: pointer events. `touch-action: pan-y` keeps the page
scrollable under a finger; the slow spin stops for reduced motion.

```js turn.js
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit, canvas } = stage('#22201d');
fit(7, 0);
const thing = new THREE.Group();
const cream = new THREE.MeshPhysicalMaterial({ color: '#e9e1d2',
  roughness: .35, clearcoat: .8 });
const gold = new THREE.MeshPhysicalMaterial({ color: '#c9a46a',
  metalness: 1, roughness: .25 });
const points = [[0, -1.2], [.75, -1.2], [.8, -1.05], [.8, .55], [.55, .9],
  [.28, 1.02], [.28, 1.15], [0, 1.15]].map(([x, y]) => new THREE.Vector2(x, y));
thing.add(new THREE.Mesh(new THREE.LatheGeometry(points, 72), cream));
const cap = new THREE.Mesh(new THREE.CylinderGeometry(.32, .32, .35, 48), gold);
cap.position.y = 1.32; thing.add(cap);
const band = new THREE.Mesh(new THREE.CylinderGeometry(.815, .815, .5, 72, 1,
  true, -.9, 1.8), gold);
band.position.y = -.3; thing.add(band);
thing.traverse((o) => { o.castShadow = o.receiveShadow = true; });
scene.add(thing);
let spin = .004, last = 0, held = false;
canvas.style.touchAction = 'pan-y'; // a finger can still scroll the page
canvas.addEventListener('pointerdown', (e) => {
  held = true; last = e.clientX; canvas.setPointerCapture(e.pointerId);
});
canvas.addEventListener('pointerup', () => { held = false; });
canvas.addEventListener('pointercancel', () => { held = false; });
canvas.addEventListener('pointermove', (e) => {
  if (!held) return;
  spin = (e.clientX - last) * .008; last = e.clientX;
  thing.rotation.y += spin;
});
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
r.setAnimationLoop(() => {
  if (!held && !still) { thing.rotation.y += spin; spin += (.004 - spin) * .04; }
  window.angle = thing.rotation.y;
  r.render(scene, camera);
});
```

Road for appear, hover and mouse-move values: our `scene-events`. It talks
to any scene through `setParam(name, value)`.

```js events.js
// pointer and appear drive a scene: our scene-events
import { mountEvents } from 'packages/scene-events/src/dom.ts';
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit } = stage('#1b1f2a');
fit(8, 0);
const form = new THREE.Mesh(new THREE.TorusKnotGeometry(1.2, .36, 200, 32),
  new THREE.MeshPhysicalMaterial({ color: '#d8b98a', roughness: .3,
    clearcoat: 1 }));
scene.add(form);
const p = { turn: 0, grow: .2 };
mountEvents(document.body, { setParam: (n, v) => { p[n] = v; } }, [
  { kind: 'appear', duration: 900, threshold: .2,
    params: [{ param: 'grow', from: .2, to: 1 }] },
  { kind: 'mouseMove', smoothMs: 120,
    params: [{ param: 'turn', axis: 'x', from: -1.2, to: 1.2 }] }]);
r.setAnimationLoop(() => {
  form.rotation.y = p.turn; form.scale.setScalar(p.grow);
    r.render(scene, camera);
});
```
