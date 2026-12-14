// Demo 3: points assemble a real product screen as the user scrolls.
import Lenis from 'lenis';
import { MathUtils } from 'three';
import { detectTier } from '../lib/tier.js';
import { makeStage, revealCanvas, showPoster } from '../lib/stage.js';
import { makeParticles } from '../lib/particles.js';
import { floatTexture, byteTexture } from '../lib/gpgpu.js';
import { startLoop, isStill, stepper } from '../lib/loop.js';
import * as T from '../lib/targets.js';

const tier = detectTier();
const canvas = document.getElementById('c');
const pin = document.querySelector('[data-pin]');
const shot = document.querySelector('[data-screen]');
const steps = [...document.querySelectorAll('[data-steps] li')];
const VIEW_H = 5.2;               // world height visible at z = 0
const ease = (x) => x * x * (3 - 2 * x);
const span = (p, a, b) => MathUtils.clamp((p - a) / (b - a), 0, 1);

async function loadShot() {
  await shot.decode().catch(() => {});
  const img = new Image();
  img.src = shot.currentSrc || shot.src;
  await img.decode();
  return img;
}

// Place the unit plane over the on-screen <img>, in world units.
function placePlane(sys, stage) {
  const r = shot.getBoundingClientRect();
  const k = VIEW_H / stage.h;
  const u = sys.uniforms;
  u.uScale.value.set(r.width * k, r.height * k, 1);
  u.uOffset.value.set((r.left + r.width / 2 - stage.w / 2) * k,
    -(r.top + r.height / 2 - stage.h / 2) * k, 0);
  const cell = (r.width * k) / sys.cells.w;
  sys.cell = cell;
  sys.points.material.uniforms.uPx.value = stage.px;
}

// p in 0..1 down the pinned section -> every visual state.
function apply(p, sys) {
  const assemble = ease(span(p, 0.02, 0.62));
  const handoff = ease(span(p, 0.66, 0.84));
  const u = sys.uniforms;
  u.uMix.value = assemble;
  sys.points.material.uniforms.uSize.value = sys.cell
    * (0.55 + 0.7 * assemble);
  u.uNoise.value = MathUtils.lerp(0.5, 0.02, assemble);
  sys.points.material.uniforms.uOpacity.value = (0.55 + 0.45 * assemble)
    * (1 - handoff);
  shot.style.opacity = handoff;
  const at = p < 0.3 ? 0 : p < 0.66 ? 1 : 2;
  steps.forEach((li, i) => li.classList.toggle('on', i === at));
}

function progress() {
  const r = pin.getBoundingClientRect();
  return MathUtils.clamp(-r.top / (r.height - innerHeight), 0, 1);
}

// Particles + targets for this screenshot: scatter cloud -> picture.
async function buildSystem(stage, n) {
  const pic = T.image(await loadShot(), n);
  const side = tier.size;
  const tex = (d) => floatTexture(d, side, side);
  const cloud = T.cloud(n, 1.8, 2.0, 1.2);
  const sys = makeParticles(stage.renderer, { size: side, half: tier.half,
    from: cloud, start: cloud, to: pic.pos, seed: pic.sweep,
    image: byteTexture(pic.col, side, side),
    sim: { spring: 4.2, drag: 3.2, travel: 2.6, freq: 0.5 } });
  sys.cells = pic;
  sys.setTargets(tex(cloud), tex(pic.pos));
  stage.scene.add(sys.points);
  stage.hooks.push(() => placePlane(sys, stage));
  placePlane(sys, stage);
  return sys;
}

function hud(n, pic) {
  const count = n.toLocaleString('en');
  document.querySelector('[data-count]').textContent = count;
  document.querySelector('[data-note]').textContent = `tier ${tier.name} | `
    + `${count} points | ${pic.w} x ${pic.h} cells`;
}

// Lenis keeps its own raf: the render loop sleeps off screen, and a
// sleeping Lenis would freeze page scroll.
function smoothScroll() {
  const lenis = new Lenis({ lerp: 0.1 });
  const frame = (t) => { lenis.raf(t); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
}

async function main() {
  if (tier.name === 'poster' || tier.reduce) {
    return showPoster(tier.reduce ? 'reduced-motion' : 'nogl');
  }
  const stage = makeStage(canvas, tier, { fov: 36 });
  const half = MathUtils.degToRad(18);          // fov 36 / 2
  stage.camera.position.set(0, 0, VIEW_H / 2 / Math.tan(half));
  const n = tier.size * tier.size;
  const sys = await buildSystem(stage, n);
  hud(n, sys.cells);
  const state = { forced: null };
  const update = (dt, t) => {
    apply(state.forced ?? progress(), sys);
    sys.step(dt, t);
  };
  const render = () => stage.renderer.render(stage.scene, stage.camera);
  window.__api = { step: stepper(update, render), state, sys };
  if (!isStill()) {
    smoothScroll();
    startLoop(canvas, (dt, t) => { update(dt, t); render(); });
  }
  revealCanvas(canvas);
  window.__ready = true;
}

main().catch((e) => { console.error(e); showPoster('error'); });
