import { Group, TextureLoader, Vector3 } from 'three';
import { fitObject } from '../lib/fit.js';
import { studio } from '../lib/scene-kit.js';
import { materialSet, assertMaterialSet } from '../lib/materials.js';
import { makeBook, makeDevice, makeSeal, EMBLEM } from '../lib/objects.js';
import { ground } from '../lib/hero.js';
import { run, note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const m = materialSet();
const tex = await new TextureLoader().loadAsync('/screens/dashboard-phone.jpg');

const book = makeBook(m, EMBLEM);
book.position.set(-2.2, 0, 0);
book.rotation.set(0.0, 0.5, 0.04);
const device = makeDevice(m, tex, renderer.capabilities.getMaxAnisotropy());
device.position.set(0, 0, 0.3);
device.rotation.set(-0.12, -0.2, 0.03);
const seal = makeSeal(m, EMBLEM);
seal.position.set(2.2, 0, -0.4);
seal.scale.setScalar(0.85);
const props = new Group();
props.add(book, device, seal);
scene.add(props);
[book, device, seal].forEach(ground);
assertMaterialSet(scene);

// Copy owns the top strip; the objects are fitted into the band below it
// (NDC y from -0.95 up to the copy's lower edge), so they never overlap.
function layout() {
  const copy = document.querySelector('.copy').getBoundingClientRect();
  const top = 1 - 2 * (copy.bottom + 24) / innerHeight;
  const tight = camera.aspect < 1;
  book.position.x = tight ? -1.8 : -2.2;
  seal.position.x = tight ? 1.8 : 2.2;
  fitObject(camera, props, new Vector3(0, 0.9, 0), new Vector3(0, 0.4, 1)
    .normalize(), { margin: 0.03, band: [-0.92, top] });
}
layout();
addEventListener('resize', layout);

run(renderer, (t) => {
  device.rotation.y = -0.2 + Math.sin(t * 0.5) * 0.12;
  book.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.08;
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`tier ${tier.name} | ${renderer.info.render.triangles} tris`);
});
