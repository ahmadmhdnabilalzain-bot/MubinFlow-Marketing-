import { TextureLoader, Vector3 } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { makeDevice, makeLaptop } from '../lib/objects.js';
import { fitObject, ndcRect, toPx } from '../lib/fit.js';
import { ground } from '../lib/hero.js';
import { run, note } from '../lib/run.js';

const s = await studio();
const { renderer, scene, camera, shadows, tier } = s;
const phone = innerWidth < 700;
const m = materialSet();
const src = phone ? 'dashboard-phone' : 'dashboard-desktop';
const tex = await new TextureLoader().loadAsync(`/screens/${src}.jpg`);
const aniso = renderer.capabilities.getMaxAnisotropy();
// Art-direct per breakpoint: a phone shot for phones, desktop for desktop.
const device = phone ? makeDevice(m, tex, aniso) : makeLaptop(m, tex, aniso);
device.rotation.y = phone ? -0.12 : -0.1;
scene.add(ground(device));
const w = renderer.domElement.clientWidth, h = renderer.domElement.clientHeight;
const dir = new Vector3(phone ? 0.1 : 0.12, phone ? 0.28 : 0.16, 1).normalize();
fitObject(camera, device, new Vector3(0, 1.1, 0), dir, {
  margin: 0.04, band: phone ? [-0.95, 0.5] : [-0.95, 0.4],
  xband: [-1, 1],
});
const px = toPx(ndcRect(camera, device.userData.face), w, h);
const sw = Math.round(px.right - px.left);
document.body.dataset.screenPx = sw;
// Readable means the screenshot is shown at least ~70% of its pixel width.
const need = phone ? 250 : 640;
document.body.dataset.readable = String(sw >= need);
run(renderer, (t) => {
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`screen ${sw}px wide (need ${need}) | aniso ${aniso} | ${tier.name}`);
});
