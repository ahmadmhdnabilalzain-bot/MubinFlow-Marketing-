// A product stage: one lit object at a time, poster when WebGL is not
// worth it. Edit PRODUCTS (names match public/models/<name>.glb).
import { Box3, Color, Group } from 'three';
import { makeStage, loadEnvironment, addLights } from './lib/stage.js';
import { ContactShadows } from './lib/contact-shadows.js';
import { detectTier } from './lib/tier.js';
import { run } from './lib/run.js';
import { makeLoader, loadProduct, applyBake, tune, frame }
  from './lib/viewer.js';

const PRODUCTS = [
  { name: 'bottle', tag: 'Water', title: 'Clear, cold, and ready.' },
  { name: 'lantern', tag: 'Light', title: 'Evenings, lit warm.', dark: true },
  { name: 'phone', tag: 'Phone', title: 'Everything, in one hand.' },
];
const $ = (id) => document.getElementById(id);
const tier = detectTier();
let current = PRODUCTS[0];

function show(p) {
  current = p;
  $('tag').textContent = p.tag;
  $('title').textContent = p.title;
  document.documentElement.dataset.theme = p.dark ? 'dark' : 'light';
  $('poster').src = `${import.meta.env.BASE_URL}posters/${p.name}.jpg`;
  for (const b of $('pick').children) {
    b.setAttribute('aria-current', String(b.dataset.name === p.name));
  }
  return p;
}
for (const p of PRODUCTS) {
  const b = document.createElement('button');
  b.textContent = p.tag;
  b.dataset.name = p.name;
  b.onclick = () => show(p) && window.__swap?.(p);
  $('pick').append(b);
}
show(PRODUCTS[0]);

if (tier.name === 'poster') {
  $('poster').hidden = false;
  $('c').hidden = true;
} else {
  await start();
}

async function start() {
  const stage = makeStage($('c'), tier);
  const { renderer, scene, camera } = stage;
  await loadEnvironment(renderer, scene);
  addLights(scene, tier);
  const loader = makeLoader();
  const models = {};
  const rig = new Group();
  for (const p of PRODUCTS) {
    const m = await loadProduct(loader, p.name, '', renderer);
    tune(m);
    await applyBake(m, p.name, { ao: 1, light: 0.6 });
    m.visible = false;
    models[p.name] = m;
    rig.add(m);
  }
  const shadows = new ContactShadows(renderer, { res: tier.shadow || 256 });
  shadows.position.y = 0.004;
  scene.add(rig, shadows);
  const swap = (p) => {
    for (const k in models) models[k].visible = k === p.name;
    scene.background = new Color(p.dark ? '#0b0d12' : '#e9edf4');
    scene.environmentIntensity = p.dark ? 0.3 : 0.9;
    const portrait = innerWidth / innerHeight < 0.8;
    frame(camera, new Box3().setFromObject(models[p.name]),
      { pad: portrait ? 1.9 : 1.25, lift: portrait ? 0.2 : 0.02 });
  };
  window.__swap = swap;
  addEventListener('resize', () => swap(current));
  swap(current);
  run(renderer, (t) => {
    const sway = tier.reduce ? 0 : Math.sin(t * 0.4) * 0.25;
    models[current.name].rotation.y = -0.4 + sway;
    shadows.render(scene);
    renderer.render(scene, camera);
  });
}
