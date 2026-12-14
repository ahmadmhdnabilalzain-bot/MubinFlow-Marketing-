import { detectTier } from '../lib/tier.js';
import { makeStage, loadEnvironment, addLights } from '../lib/stage.js';
import { ContactShadows } from '../lib/contact-shadows.js';
import { materialSet, assertMaterialSet } from '../lib/materials.js';
import { buildStillLife, centre } from '../lib/hero.js';
import { makeFloor } from '../lib/floor.js';
import { run, note } from '../lib/run.js';

const tier = detectTier();
const stage = makeStage(document.getElementById('c'), tier);
const { renderer, scene, camera } = stage;
await loadEnvironment(renderer, scene);
addLights(scene, tier);

const hero = buildStillLife(materialSet());
scene.add(hero);
assertMaterialSet(scene);

const floor = makeFloor({ res: tier.shadow || 256 });
scene.add(floor);
const shadows = new ContactShadows(renderer, { res: tier.shadow || 256 });
shadows.position.y = 0.004;
shadows.hide = [floor];
scene.add(shadows);

camera.position.set(0.6, 3.1, 9.6);
camera.lookAt(centre);

run(renderer, (t) => {
  hero.rotation.y = Math.sin(t * 0.3) * 0.12;
  shadows.render(scene);
  renderer.render(scene, camera);
  note(`tier ${tier.name} | dpr ${renderer.getPixelRatio().toFixed(2)}`);
});
