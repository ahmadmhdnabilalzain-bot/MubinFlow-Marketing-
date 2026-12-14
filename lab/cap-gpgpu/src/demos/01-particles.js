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
const portrait = isPortrait();
const MORPH_SECONDS = 2.6;
const CLOUD = 3;                       // index of the scatter cloud

// Targets as textures, plus the cloud as raw data (the start state).
async function buildShapes(n, size) {
  const word = await T.text(n, portrait ? ['FL', 'OW'] : ['FLOW'],
    portrait ? 3.1 : 6.4);
  const box = portrait ? { w: 3.2, h: 2.6 } : { w: 5.4, h: 3.2 };
  const mesh = await T.mesh(n, '/models/camera.gltf', box);
  const k = portrait ? 0.5 : 1;
  const raw = [T.sphere(n, portrait ? 1.27 : 1.55), word.data, mesh,
    T.cloud(n, 9 * k, 6 * k, 5)];
  return { tex: raw.map((d) => floatTexture(d, size, size)), cloud: raw[3] };
}

// Morph state machine: shape i is reached from the previous shape.
function makeMorph(sys, tex) {
  const s = { shape: null, mix: 1, auto: !isStill(), onChange: () => {} };
  s.go = (i, manual = false) => {
    if (manual) s.auto = false;
    const from = s.shape === null || s.shape === i ? CLOUD : s.shape;
    sys.setTargets(tex[from], tex[i]);
    s.shape = i;
    s.mix = tier.reduce ? 1 : 0;       // reduced motion: snap, no flight
    s.onChange(i);
  };
  s.update = (dt) => {
    s.mix = Math.min(1, s.mix + dt / MORPH_SECONDS);
    sys.uniforms.uMix.value = s.mix;
  };
  return s;
}

function bindChips(morph) {
  const chips = [...document.querySelectorAll('[data-shape]')];
  chips.forEach((b) => b.addEventListener('click',
    () => morph.go(+b.dataset.shape, true)));
  morph.onChange = (i) => chips.forEach(
    (b, k) => b.setAttribute('aria-pressed', k === i));
}

function layout(stage, sys) {
  const content = portrait ? { w: 3.6, h: 3.6 } : { w: 6.8, h: 3.6 };
  const fit = () => {
    fitCamera(stage.camera, stage.w / stage.h, content);
    const k = portrait ? 1 : 0.82;     // clear of the copy on desktop
    sys.uniforms.uScale.value.set(k, k, k);
    sys.uniforms.uOffset.value.set(portrait ? 0 : 0.3,
      portrait ? -0.3 : -0.45, 0);
    const u = sys.points.material.uniforms;
    u.uPx.value = stage.px;
    const base = portrait ? 0.024 : 0.018;
    u.uSize.value = base * (tier.name === 'low' ? 1.9 : 1);
  };
  stage.hooks.push(fit);
  fit();
}

function hud(count, fps) {
  document.querySelector('[data-count]').textContent =
    count.toLocaleString('en');
  document.querySelector('[data-note]').textContent = `tier ${tier.name} | `
    + `${count.toLocaleString('en')} points | `
    + `${fps ? `${fps} fps` : 'warming up'}`;
}

function runLoop(update, render, count) {
  let frames = 0;
  let acc = 0;
  startLoop(canvas, (dt, t) => {
    update(dt, t);
    render();
    frames += 1;
    acc += dt;
    if (acc < 1) return;
    hud(count, Math.round(frames / acc));
    frames = 0;
    acc = 0;
  });
}

async function main() {
  if (tier.name === 'poster') {
    return showPoster(tier.gpu ? 'software' : 'nogl');
  }
  const stage = makeStage(canvas, tier);
  const n = tier.size * tier.size;
  const { tex, cloud } = await buildShapes(n, tier.size);
  const sys = makeParticles(stage.renderer, { size: tier.size,
    half: tier.half, from: cloud, to: cloud, start: cloud,
    sim: tier.reduce ? { noise: 0, travel: 0 } : {} });
  stage.scene.add(sys.points);
  layout(stage, sys);
  const pointer = makePointer(canvas, stage.camera);
  const morph = makeMorph(sys, tex);
  bindChips(morph);
  const update = (dt, t) => {
    morph.update(dt);
    pointer.update(dt, t);
    sys.uniforms.uPointer.value.copy(pointer.world);
    sys.step(dt, t);
  };
  const render = () => stage.renderer.render(stage.scene, stage.camera);
  morph.go(0, true);
  morph.auto = !isStill() && !tier.reduce;
  hud(n);
  window.__api = { step: stepper(update, render), go: morph.go, morph };
  if (isStill() || tier.reduce) {
    window.__api.step(tier.reduce ? 150 : 1);
  } else {
    setInterval(() => cycle(morph), 5200);
    runLoop(update, render, n);
  }
  revealCanvas(canvas);
  window.__ready = true;
}

function cycle(morph) {
  if (!morph.auto || document.hidden) return;
  morph.go(((morph.shape ?? 0) + 1) % 3);
}

main().catch((e) => { console.error(e); showPoster('error'); });
