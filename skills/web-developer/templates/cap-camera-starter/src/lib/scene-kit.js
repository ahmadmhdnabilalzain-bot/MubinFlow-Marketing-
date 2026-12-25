// Boot the usual studio in four lines: stage, env, lights, shadows. No floor plane: the
// backdrop colour and the contact shadow ground the subject.
import { makeStage, loadEnvironment, addLights } from './stage.js';
import { ContactShadows } from './contact-shadows.js';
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
  const shadows = new ContactShadows(renderer, { res });
  shadows.position.y = 0.004;
  // Studio furniture, not props: exempt from the PBR-only assertion.
  shadows.plane.userData.unlit = shadows.blurPlane.userData.unlit = true;
  scene.add(shadows);
  return { ...stage, tier, lights, shadows };
}
