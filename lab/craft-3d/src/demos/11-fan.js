// Fanned cards scrubbed on a pinned device (the Siri pattern).
import { CanvasTexture, Group, Mesh, MeshStandardMaterial, SRGBColorSpace,
  TextureLoader } from 'three';
import { studio } from '../lib/scene-kit.js';
import { materialSet } from '../lib/materials.js';
import { makeDevice } from '../lib/objects.js';
import { roundedPlane, slab } from '../lib/shapes.js';
import { scrollProgress, smooth } from '../lib/timeline.js';
import { ground } from '../lib/hero.js';
import { note } from '../lib/run.js';

const forced = new URLSearchParams(location.search).get('p');
const s = await studio();
const { renderer, scene, camera, shadows } = s;
const m = materialSet();
const tex = await new TextureLoader().loadAsync('/screens/dashboard-phone.jpg');
const phone = makeDevice(m, tex, renderer.capabilities.getMaxAnisotropy());
const words = ['Mail', 'Photos', 'Notes', 'Maps', 'Files'];
const cards = words.map((w, i) => {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 704;
  const g = c.getContext('2d');
  g.fillStyle = ['#2438ff', '#f3efe6', '#16181d', '#cfe0ff', '#f3efe6'][i];
  g.fillRect(0, 0, 512, 704);
  g.fillStyle = i === 1 || i === 4 || i === 3 ? '#16181d' : '#fff';
  g.font = '600 64px system-ui'; g.fillText(w, 40, 110);
  const t = new CanvasTexture(c); t.colorSpace = SRGBColorSpace;
  const mat = new MeshStandardMaterial({ color: '#000', emissive: '#fff',
    emissiveMap: t, emissiveIntensity: 0.95, roughness: 0.4 });
  const mesh = new Mesh(roundedPlane(1.2, 1.65, 0.1), mat);
  mesh.position.z = -0.05 * i;
  return mesh;
});
const fan = new Group();
fan.add(...cards);
scene.add(ground(phone), fan);
camera.position.set(0, 2.2, 8.6);
camera.lookAt(0, 1.15, 0);

renderer.setAnimationLoop(() => {
  const p = forced === null ? scrollProgress() : +forced;
  const open = smooth(0, 0.5, p);
  cards.forEach((c, i) => {
    const k = (i - 2) / 2; // -1..1 across the fan
    c.position.x = k * 2.35 * open;
    c.position.y = 1.2 + 0.25 * (1 - Math.abs(k)) * open;
    c.rotation.z = -k * 0.22 * open;
    c.rotation.y = -k * 0.35 * open;
    c.position.z = -0.45 + (1 - Math.abs(k)) * 0.1;
  });
  phone.rotation.y = (0.5 - open) * 0.2;
  shadows.render(scene);
  renderer.render(scene, camera);
  window.__ready = true;
  note(`scrub ${(open * 100).toFixed(0)}%`);
});
