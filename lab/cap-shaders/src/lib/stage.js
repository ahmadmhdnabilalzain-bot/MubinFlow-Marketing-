import * as THREE from 'three';
import { detectTier, renderSize } from './tier.js';

// Shared bootstrap: renderer, fullscreen triangle, loop, resize, pause.
// ?still=1 stops after `frames` frames; ?t=SECONDS pins the clock so
// captures are deterministic. window.__ready flips true when painted.
const Q = new URLSearchParams(location.search);

export const FULL_VERT = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }`;

export function makeTriangle() {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(
    new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  g.setAttribute('uv', new THREE.BufferAttribute(
    new Float32Array([0, 0, 2, 0, 0, 2]), 2));
  return g;
}

// opts.lowScale: extra resolution cut on the low tier (heavy shaders).
export function createStage(canvas, opts = {}) {
  const tier = detectTier();
  if (tier.name === 'low') tier.scale *= opts.lowScale ?? 1;
  const renderer = new THREE.WebGLRenderer({
    canvas, antialias: false, alpha: false, powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  const camera = new THREE.Camera();
  const size = { w: 1, h: 1, k: 1, css: [1, 1] };
  const fit = () => {
    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(devicePixelRatio, 2);
    const s = renderSize(tier, r.width, r.height, dpr);
    renderer.setPixelRatio(1);
    renderer.setSize(s.w, s.h, false);
    Object.assign(size, s, { css: [r.width, r.height] });
  };
  fit();
  new ResizeObserver(fit).observe(canvas);
  return { tier, renderer, camera, size, still: Q.has('still') };
}

export function loop(stage, frame, frames = 3) {
  const { renderer, still } = stage;
  const pinned = Q.has('t') ? parseFloat(Q.get('t')) : null;
  let t0 = performance.now(), last = t0, n = 0, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; })
    .observe(renderer.domElement);
  renderer.setAnimationLoop((now) => {
    if (!visible || document.hidden) { last = now; return; }
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(pinned ?? (now - t0) / 1000, dt, n);
    if (++n === frames) window.__ready = true;
    if (still && n >= frames) renderer.setAnimationLoop(null);
  });
}

// Reduced motion / no GL: show the poster picture, skip the canvas.
export function usePoster(stage) {
  const reducedMotion = stage.tier.reduce;
  const show = reducedMotion || stage.tier.name === 'poster';
  document.documentElement.classList.toggle('poster', show);
  if (show) window.__ready = true;
  return show;
}
