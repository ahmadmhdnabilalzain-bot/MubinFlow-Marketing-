// Raw vs baked: same product, same camera, split by a draggable line.
import { Scene, Color } from 'three';
import { makeStage, loadEnvironment, addLights } from '../lib/stage.js';
import { ContactShadows } from '../lib/contact-shadows.js';
import { detectTier } from '../lib/tier.js';
import { run, note } from '../lib/run.js';
import { makeLoader, loadProduct, applyBake, tune, frame }
  from '../lib/viewer.js';
import { Box3 } from 'three';

const q = new URLSearchParams(location.search);
const name = q.get('p') || 'lantern';
const tier = detectTier();
const SIZES = await (await fetch('/sizes.json')).json();
const info = SIZES.find((s) => s.name === name);
const kb = (n) => `${Math.round(n / 1024)} KB`;

if (tier.name === 'poster') {
  const img = document.getElementById('poster');
  img.src = `/posters/${name}.jpg`;
  img.hidden = false;
  document.getElementById('c').hidden = true;
  window.__ready = true;
  note(`poster tier | Cycles still | ${kb(info.meshopt)} model not loaded`);
} else await start();

async function sceneFor(stage, file, bake) {
  const scene = new Scene();
  scene.background = new Color('#e9edf4');
  scene.environment = stage.scene.environment;
  scene.environmentIntensity = stage.scene.environmentIntensity;
  addLights(scene, tier);
  const model = await loadProduct(stage.loader, name, file, stage.renderer);
  tune(model);
  if (bake) await applyBake(model, name, bake);
  const shadows = new ContactShadows(stage.renderer,
    { res: tier.shadow || 256 });
  shadows.position.y = 0.004;
  scene.add(model, shadows);
  return { scene, model, shadows };
}

async function start() {
  const stage = makeStage(document.getElementById('c'), tier);
  await loadEnvironment(stage.renderer, stage.scene);
  stage.loader = makeLoader(stage.renderer);
  const light = +(q.get('light') || 0.6);
  const left = await sceneFor(stage, 'raw', null);
  const right = await sceneFor(stage, 'meshopt', { ao: 1, light });
  const { renderer, camera } = stage;
  const refit = () => {
    const portrait = innerWidth / innerHeight < 0.8;
    frame(camera, new Box3().setFromObject(right.model), {
      pad: portrait ? 1.35 : 1.7, lift: portrait ? -0.16 : 0 });
  };
  refit();
  addEventListener('resize', refit);
  const split = document.getElementById('split');
  let frac = +(q.get('split') || 0.5);
  const place = () => { split.style.left = `${frac * 100}%`; };
  split.hidden = false; place();
  split.onpointerdown = (e) => {
    split.setPointerCapture(e.pointerId);
    split.onpointermove = (m) => {
      frac = Math.min(0.95, Math.max(0.05, m.clientX / innerWidth)); place();
    };
  };
  document.getElementById('lab-l').textContent =
    `Raw ${kb(info.raw)}`;
  document.getElementById('lab-r').textContent =
    `Baked + meshopt ${kb(info.meshopt + info.light.webp)}`;
  run(renderer, (t) => {
    const yaw = Number(q.get('yaw') ?? -0.5) + Math.sin(t * 0.4) * 0.25 *
      (tier.reduce ? 0 : 1);
    for (const s of [left, right]) {
      s.model.rotation.y = yaw;
      s.shadows.render(s.scene);
    }
    const w = renderer.domElement.width, h = renderer.domElement.height;
    renderer.setScissorTest(true);
    const x = Math.round(frac * w);
    renderer.setScissor(0, 0, x, h);
    renderer.setViewport(0, 0, w, h);
    renderer.render(left.scene, camera);
    renderer.setScissor(x, 0, w - x, h);
    renderer.render(right.scene, camera);
    note(`tier ${tier.name} | ${name} | AO + lightmap on UV1`);
  });
}
