# Scenes that answer appear, hover and the pointer

Turning by hand is in `code-moment-chair.md`. The knot stands in for the
client's model.

Road for appear, hover and mouse-move values: our `scene-events`. It talks
to any scene through `setParam(name, value)`.

```js events.js
// pointer and appear drive a scene: our scene-events
import { mountEvents } from 'packages/scene-events/src/dom.ts';
import { stage } from './stage.js';
const { THREE, r, scene, camera, fit, run } = stage('#1b1f2a');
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
run(() => {
  form.rotation.y = p.turn; form.scale.setScalar(p.grow);
    r.render(scene, camera);
});
```
