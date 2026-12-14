import { TextureLoader } from 'three';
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
scene.add(book, device, seal);
[book, device, seal].forEach(ground);
assertMaterialSet(scene);

camera.position.set(-0.5, 4.2, 10.4);
camera.lookAt(-0.5, 0.9, 0.3);

run(renderer, (t) => {
  device.rotation.y = -0.2 + Math.sin(t * 0.5) * 0.12;
  book.rotation.y = 0.5 + Math.sin(t * 0.4) * 0.08;
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`tier ${tier.name} | ${renderer.info.render.triangles} tris`);
});
