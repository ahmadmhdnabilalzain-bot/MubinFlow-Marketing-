// Demo 1: FBO particles morphing sphere -> word -> product (glTF).
import { detectTier } from '../lib/tier.js';
import { makeStage, revealCanvas, showPoster } from '../lib/stage.js';
import { makeParticles } from '../lib/particles.js';
import { floatTexture } from '../lib/gpgpu.js';
import { fitCamera, isPortrait } from '../lib/fit.js';
import { makePointer } from '../lib/pointer.js';
import { startLoop, isStill, stepper } from '../lib/loop.js';
import * as T from '../lib/targets.js';

const tier = detectTier();
const canvas = document.getElementById('c');
const note = document.querySelector('[data-note]');
const portrait = isPortrait();
const MORPH_SECONDS = 2.6;

async function buildShapes(n, size) {
  const k = portrait ? 0.5 : 1;
  const word = await T.text(n, portrait ? ['FL', 'OW'] : ['FLOW'],
    portrait ? 3.1 : 6.4);
  const mesh = await T.mesh(n, '/models/camera.gltf', portrait ? { w: 3.2, h: 2.6 } : { w: 5.4, h: 3.2 });
  const tex = (d) => floatTexture(d, size, size);
  return [tex(T.sphere(n, 1.55 * (portrait ? 0.82 : 1))), tex(word.data),
    tex(mesh), tex(T.cloud(n, 9 * k, 6 * k, 5))];
}

function setupUi(go) {
  const chips = [...document.querySelectorAll('[data-shape]')];
  chips.forEach((b) => b.addEventListener('click', () => go(+b.dataset.shape)));
  return (i) => chips.forEach((b, k) => b.setAttribute('aria-pressed', k === i));
}

async function main() {
  if (tier.name === 'poster') return showPoster(tier.gpu ? 'software' : 'nogl');
  const stage = makeStage(canvas, tier);
  const { renderer, scene, camera } = stage;
  const n = tier.size * tier.size;
  const shapes = await buildShapes(n, tier.size);
  const sys = makeParticles(renderer, { size: tier.size, half: tier.half,
    from: new Float32Array(n * 4), to: new Float32Array(n * 4),
    start: shapes[3].image.data, sim: tier.reduce ? { noise: 0, travel: 0 } : {} });
  sys.setTargets(shapes[3], shapes[0]);
  scene.add(sys.points);
  const pointer = makePointer(canvas, camera);
  const content = portrait ? { w: 3.6, h: 3.6 } : { w: 6.8, h: 3.6 };
  const fit = () => {
    const k = portrait ? 1 : 0.82;
    sys.uniforms.uScale.value.set(k, k, k);
    sys.uniforms.uOffset.value.set(portrait ? 0 : 0.3, portrait ? -0.3 : -0.45, 0);
    fitCamera(camera, stage.w / stage.h, content);
    sys.points.material.uniforms.uPx.value = stage.px;
    sys.points.material.uniforms.uSize.value = (portrait ? 0.024 : 0.018)
      * (tier.name === 'low' ? 1.9 : 1);
  };
  stage.hooks.push(fit); fit();
  const state = { shape: 0, mix: 0, morphing: true, auto: !isStill() };
  const mark = setupUi((i) => go(i, true));
  function go(i, manual) {
    if (manual) state.auto = false;
    sys.setTargets(shapes[state.shape === i ? 3 : state.shape], shapes[i]);
    if (state.shape === i && !manual) return;
    state.shape = i; state.mix = 0; state.morphing = true; mark(i);
    if (tier.reduce) { state.mix = 1; sys.uniforms.uMix.value = 1; settle(120); }
  }
  const update = (dt, t) => {
    if (state.morphing) state.mix = Math.min(1, state.mix + dt / MORPH_SECONDS);
    if (state.mix >= 1) state.morphing = false;
    sys.uniforms.uMix.value = state.mix;
    pointer.update(dt, t);
    sys.uniforms.uPointer.value.copy(pointer.world);
    sys.step(dt, t);
  };
  const render = () => renderer.render(scene, camera);
  const settle = (frames) => { for (let i = 0; i < frames; i += 1) update(1 / 60, i / 60); render(); };
  hud(tier, n);
  window.__api = { step: stepper(update, render), go, state, sys };
  window.__api.go(0, true);
  state.shape = 0; state.mix = 0;
  sys.setTargets(shapes[3], shapes[0]);
  if (isStill() || tier.reduce) { settle(tier.reduce ? 150 : 0); revealCanvas(canvas); window.__ready = true; return; }
  autoCycle(go, state);
  loop(update, render);
  revealCanvas(canvas); window.__ready = true;
}

function loop(update, render) {
  let frames = 0, acc = 0;
  startLoop(canvas, (dt, t) => {
    update(dt, t); render();
    frames += 1; acc += dt;
    if (acc > 1) { hud.fps = Math.round(frames / acc); frames = 0; acc = 0; hud(); }
  });
}

function hud(t, n) {
  if (t) { hud.t = t; hud.n = n; }
  document.querySelector('[data-count]').textContent =
    hud.n.toLocaleString('en');
  note.textContent = `tier ${hud.t.name} | ${hud.n.toLocaleString('en')}`
    + ` points | ${hud.fps ? `${hud.fps} fps` : 'warming up'}`;
}

function autoCycle(go, state) {
  let i = 0;
  setInterval(() => {
    if (!state.auto || document.hidden) return;
    i = (i + 1) % 3; go(i, false);
  }, 5200);
}

main().catch((e) => { console.error(e); showPoster('error'); });
