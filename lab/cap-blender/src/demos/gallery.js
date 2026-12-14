// The three products in one studio. Poster tier gets the Cycles still.
import { Group } from 'three';
import { studio } from '../lib/scene-kit.js';
import { run, note } from '../lib/run.js';
import { makeLoader, loadProduct, applyBake, tune }
  from '../lib/viewer.js';

const s = await studio({ bg: '#e9edf4' });
const { renderer, scene, camera, shadows, tier } = s;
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
    const wide = innerWidth / innerHeight > 1.05;
    const p = parts;
    if (wide) {
      p.bottle.position.x = -2.9; p.lantern.position.x = 0;
      p.phone.position.x = 2.9;
      p.bottle.position.z = p.phone.position.z = 0.2;
      p.lantern.position.z = -0.2;
    } else { // phone: a tight triangle under the copy block
      p.bottle.position.x = -1.5; p.phone.position.x = 1.5;
      p.lantern.position.x = 0;
      p.bottle.position.z = p.phone.position.z = 0.9;
      p.lantern.position.z = -0.9;
    }
    const aspect = innerWidth / innerHeight;
    const dist = wide ? 12.5 : Math.max(11, 9.2 / aspect);
    camera.position.set(0, wide ? 2.2 : 3.4, dist);
    camera.lookAt(0, wide ? 1.0 : 0.2, 0);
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
