import * as THREE from 'three';
import { createStage, loop, makeTriangle, usePoster, FULL_VERT }
  from '../lib/stage.js';
import { Fluid } from '../lib/fluid.js';
import { colour } from '../lib/palette.js';
import { initChrome, ease } from '../lib/chrome.js';
import finish from '../glsl/finish.glsl?raw';
import frag from '../glsl/03-flow.frag?raw';

// Demo 3: cursor-driven stable fluids, ping-pong half-float targets.
const stage = createStage(document.getElementById('c'));
const st = initChrome();
const Q = new URLSearchParams(location.search);
const CFG = { curl: 24, pressure: 0.8, velDecay: 0.35, dyeDecay: 0.9 };
const INKS = ['electric', 'coral', 'rose'].map(colour);

function dyeColour(t, a) {
  const f = (t * 0.3) % INKS.length, i = Math.floor(f);
  const c = INKS[i].clone().lerp(INKS[(i + 1) % INKS.length], f - i);
  return [c.r * a, c.g * a, c.b * a];
}

// Idle "ghost" pointer: keeps the hero alive with no input.
const ghost = (t) => [
  0.5 + 0.30 * Math.sin(t * 0.61 + 1.0) * Math.cos(t * 0.23),
  0.5 + 0.24 * Math.sin(t * 0.83)];

function start() {
  const { renderer, camera, size, tier, still } = stage;
  const aspect = size.css[0] / size.css[1];
  const sim = new Fluid(renderer, { sim: tier.sim, dye: tier.dye, aspect,
    iterations: tier.name === 'low' ? 14 : 24 });
  const u = {
    uDye: { value: null }, uTexel: { value: sim.dyeTexel },
    uTime: { value: 0 }, uGrain: { value: 0.04 },
    uInk: { value: colour('ink') }, uDeep: { value: colour('deep') },
    uSand: { value: colour('sand') },
  };
  const scene = new THREE.Scene();
  const mesh = new THREE.Mesh(makeTriangle(), new THREE.ShaderMaterial({
    uniforms: u, vertexShader: FULL_VERT, depthTest: false,
    fragmentShader: finish + frag }));
  mesh.frustumCulled = false;
  scene.add(mesh);
  const ptr = { x: 0.5, y: 0.5, last: -9, has: false };
  addEventListener('pointermove', (e) => {
    const x = e.clientX / innerWidth, y = 1 - e.clientY / innerHeight;
    if (ptr.has) push(sim, ptr.x, ptr.y, x, y, performance.now() / 1000);
    Object.assign(ptr, { x, y, has: true, last: performance.now() / 1000 });
  });
  addEventListener('pointerleave', () => { ptr.has = false; });
  const draw = (t) => {
    u.uDye.value = sim.dye.read.texture;
    u.uTime.value = t;
    renderer.setRenderTarget(null);
    renderer.render(scene, camera);
  };
  if (still) return scripted(sim, draw);
  let gp = ghost(0);
  loop(stage, (t, dt) => {
    const now = performance.now() / 1000;
    if (now - ptr.last > 1.5) {
      const g = ghost(t);
      push(sim, gp[0], gp[1], g[0], g[1], t);
      gp = g;
    }
    ease(st, dt);
    scrollWave(sim, st.vel, t);
    sim.step(Math.min(dt, 1 / 30), CFG);
    draw(t);
  });
}

// Scroll speed shoves the fluid: three jets across the width.
function scrollWave(sim, vel, t) {
  if (Math.abs(vel) < 0.4) return;
  for (const x of [0.2, 0.5, 0.8]) {
    const y = 0.5 + 0.2 * Math.sin(t + x * 6);
    push(sim, x, y, x, y - vel * 0.0006, t);
  }
}

function push(sim, x, y, nx, ny, t) {
  const dx = (nx - x) * 5200, dy = (ny - y) * 5200;
  if (Math.abs(dx) + Math.abs(dy) < 1) return;
  // Dye scales with speed: slow moves must not pile up into white.
  const amount = 0.16 + 0.5 * Math.min(1, Math.hypot(dx, dy) / 2500);
  sim.splat(nx, ny, dx, dy, dyeColour(t, amount), 0.0016);
}

// Deterministic capture: replay a fixed pointer path for 170 steps.
function scripted(sim, draw) {
  let p = ghost(0);
  for (let i = 1; i <= 170; i++) {
    const t = i / 60, g = ghost(t * 3.2 + 2);
    push(sim, p[0], p[1], g[0], g[1], t * 3.2);
    if (Q.has('s') && i > 100 && i < 130) scrollWave(sim, +Q.get('s') * 60, t);
    sim.step(1 / 60, CFG);
    p = g;
  }
  let n = 0;
  stage.renderer.setAnimationLoop(() => {
    draw(8);
    if (++n < 3) return;
    window.__ready = true;
    stage.renderer.setAnimationLoop(null);
  });
}

// Boot last: everything above must be initialised first.
if (!usePoster(stage)) {
  if (Fluid.supported(stage.renderer)) start();
  else {
    document.documentElement.classList.add('poster');
    window.__ready = true;
  }
}
