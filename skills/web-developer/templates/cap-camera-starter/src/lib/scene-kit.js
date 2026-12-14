// Boot the usual studio in four lines: stage, env, lights, floor, shadows.
import { makeStage, loadEnvironment, addLights } from './stage.js';
import { ContactShadows } from './contact-shadows.js';
import { makeFloor } from './floor.js';
import { detectTier } from './tier.js';

export async function studio(opts = {}) {
  const tier = detectTier();
  const canvas = opts.canvas || document.getElementById('c');
  const post = opts.post ?? tier.post.includes('dof');
  const stage = makeStage(canvas, tier, { ...opts, post });
  const { renderer, scene } = stage;
  await loadEnvironment(renderer, scene);
  const lights = addLights(scene, tier);
  const res = tier.shadow || 256;
  const floor = makeFloor({ res: Math.max(256, res / 2), bg: opts.bg });
  floor.visible = tier.name !== 'low' || opts.floorOnLow;
  const shadows = new ContactShadows(renderer, { res });
  shadows.position.y = 0.004;
  shadows.hide = [floor];
  // Studio furniture, not props: exempt from the PBR-only assertion.
  floor.userData.unlit = shadows.plane.userData.unlit = true;
  shadows.blurPlane.userData.unlit = true;
  scene.add(floor, shadows);
  return { ...stage, tier, lights, floor, shadows };
}
