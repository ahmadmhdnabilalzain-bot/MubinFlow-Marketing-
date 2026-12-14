// The three products in one studio. Poster tier gets the Cycles still.
import { Box3, Group } from 'three';
import { studio } from '../lib/scene-kit.js';
import { run, note } from '../lib/run.js';
import { makeLoader, loadProduct, applyBake, tune, frame }
  from '../lib/viewer.js';

const s = await studio({ bg: '#e9edf4' });
const { renderer, scene, camera, shadows, tier, floor } = s;
floor.visible = false; // contact shadows alone read cleaner here
if (tier.name === 'poster') {
  const img = document.getElementById('poster');
  img.src = '/posters/gallery.jpg';
  img.hidden = false;
  document.getElementById('c').hidden = true;
  window.__ready = true;
  note('poster tier | Cycles still, no WebGL');
} else await start();

async function start() {
  const loader = makeLoader(renderer);
  const rig = new Group();
  const parts = {};
  for (const name of ['bottle', 'lantern', 'phone']) {
    const m = await loadProduct(loader, name, 'meshopt', renderer);
    tune(m);
    await applyBake(m, name, { ao: 1, light: 0.6 });
    parts[name] = m;
    rig.add(m);
  }
  scene.add(rig);
  const layout = () => {
    const portrait = innerWidth / innerHeight < 0.9;
    const p = parts;
    p.bottle.position.set(portrait ? -1.05 : -2.7, 0, portrait ? 1.1 : 0.2);
    p.phone.position.set(portrait ? 1.05 : 2.7, 0, portrait ? 1.1 : 0.2);
    p.lantern.position.set(0, 0, portrait ? -0.9 : -0.2);
    for (const m of [p.bottle, p.phone]) {
      m.scale.setScalar(m.userData.base * (portrait ? 0.82 : 1));
    }
    rig.updateMatrixWorld(true);
    frame(camera, new Box3().setFromObject(rig), {
      pad: portrait ? 1.3 : 1.15, lift: portrait ? 0.2 : 0.14 });
  };
  layout();
  addEventListener('resize', layout);
  let tx = 0;
  addEventListener('pointermove', (e) => {
    tx = (e.clientX / innerWidth - 0.5) * 0.5;
  });
  run(renderer, (t) => {
    const sway = tier.reduce ? 0 : Math.sin(t * 0.35) * 0.2 + tx;
    parts.bottle.rotation.y = -0.4 + sway;
    parts.lantern.rotation.y = 0.3 - sway;
    parts.phone.rotation.y = -0.45 + sway * 0.8;
    shadows.render(scene);
    renderer.render(scene, camera);
    note(`tier ${tier.name} | meshopt + webp | AO + lightmap`);
  });
}
