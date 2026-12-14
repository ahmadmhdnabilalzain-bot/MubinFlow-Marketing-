import { studio } from '../lib/scene-kit.js';
import { materialSet, assertMaterialSet } from '../lib/materials.js';
import { puck, slab } from '../lib/shapes.js';
import { ground } from '../lib/hero.js';
import { Mesh } from 'three';
import { run, note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const m = materialSet({ transmissionScale: tier.name === 'low' ? 0.9 : 1 });
if (tier.name === 'low') renderer.transmissionResolutionScale = 0.5;

const names = ['glass', 'satin', 'paper', 'ink', 'blue'];
names.forEach((k, i) => {
  const geo = k === 'paper' ? slab(0.9, 1.4, 0.06, 0.03)
    : puck(0.62, 0.9, 0.16);
  const o = new Mesh(geo, m[k]);
  o.position.set((i - 2) * 1.55, 0, k === 'glass' ? 0.4 : 0);
  if (k === 'paper') o.rotation.set(-0.12, 0.3, 0);
  scene.add(ground(o));
});
// A coloured plate behind the glass so refraction has something to bend.
const back = new Mesh(slab(1.1, 1.6, 0.1, 0.05), m.blue);
back.position.set(-3.1, 0.8, -0.5);
scene.add(ground(back));
assertMaterialSet(scene);

camera.position.set(0, 3.6, 10.6);
camera.lookAt(0, 0.8, 0);
run(renderer, () => {
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`tier ${tier.name}: glass | satin | paper | lacquer | paint`);
});
