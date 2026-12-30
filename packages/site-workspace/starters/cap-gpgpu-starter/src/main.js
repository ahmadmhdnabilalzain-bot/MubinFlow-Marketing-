// Starter: points gather into a word and scatter again. Particles may
// form lettering only, never an object or a picture. Edit WORD; everything else is the reusable particle system.
import { detectTier } from './lib/tier.js';
import { makeStage } from './lib/stage.js';
import { makeParticles } from './lib/particles.js';
import { floatTexture } from './lib/gpgpu.js';
import { fitCamera } from './lib/fit.js';
import { makePointer } from './lib/pointer.js';
import { startLoop } from './lib/loop.js';
import * as T from './lib/targets.js';

const WORD = 'SHAPE';
const tier = detectTier();
const canvas = document.getElementById('c');
const MORPH_SECONDS = 2.6;

async function main() {
  if (tier.name === 'poster') {
    document.documentElement.dataset.poster = '1';
    return;
  }
  const stage = makeStage(canvas, tier);
  const n = tier.size * tier.size;
  const word = await T.text(n, [WORD], 6.4);
  const raw = [word.data, T.cloud(n, 9, 6, 5), T.cloud(n, 9, 6, 5, 4)];
  const tex = raw.map((d) => floatTexture(d, tier.size, tier.size));
  const sys = makeParticles(stage.renderer, { size: tier.size,
    half: tier.half, from: raw[2], to: raw[2], start: raw[2],
    sim: tier.reduce ? { noise: 0, travel: 0 } : {} });
  stage.scene.add(sys.points);
  const fit = () => {
    fitCamera(stage.camera, stage.w / stage.h, { w: 6.8, h: 3.6 });
    const u = sys.points.material.uniforms;
    u.uPx.value = stage.px;
    u.uSize.value = tier.name === 'low' ? 0.034 : 0.018;
  };
  stage.hooks.push(fit);
  fit();
  const pointer = makePointer(canvas, stage.camera);
  let shape = null;
  let mix = 1;
  const go = (i) => {
    sys.setTargets(tex[shape === null || shape === i ? 2 : shape], tex[i]);
    shape = i;
    mix = tier.reduce ? 1 : 0;
    document.querySelectorAll('[data-shape]').forEach(
      (b, k) => b.setAttribute('aria-pressed', k === i));
  };
  document.querySelectorAll('[data-shape]').forEach((b) =>
    b.addEventListener('click', () => go(+b.dataset.shape)));
  const update = (dt, t) => {
    mix = Math.min(1, mix + dt / MORPH_SECONDS);
    sys.uniforms.uMix.value = mix;
    pointer.update(dt, t);
    sys.uniforms.uPointer.value.copy(pointer.world);
    sys.step(dt, t);
  };
  const render = () => stage.renderer.render(stage.scene, stage.camera);
  go(0);
  if (tier.reduce) {
    for (let i = 0; i < 150; i += 1) update(1 / 60, i / 60);
    render();
  } else {
    startLoop(canvas, (dt, t) => { update(dt, t); render(); });
  }
  requestAnimationFrame(() => canvas.classList.add('on'));
}

main().catch(() => { document.documentElement.dataset.poster = '1'; });
