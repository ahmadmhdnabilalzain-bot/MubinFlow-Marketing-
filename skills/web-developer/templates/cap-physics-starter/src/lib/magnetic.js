// Magnetic pull for buttons and links. Transform only (no layout), real
// DOM elements, so focus, keyboard and hit areas stay native.
import { Spring } from './spring.js';

const PULL = 0.32; // fraction of pointer offset the element follows
const MAX = 10; // px cap on travel
const REACH = 0.8; // pull starts this fraction of the size outside

export function canMagnet() {
  return matchMedia('(hover: hover) and (pointer: fine)').matches
    && !matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function magnetic(el, inner) {
  if (!canMagnet()) return () => {};
  const sx = new Spring(0, 0.16), sy = new Spring(0, 0.16);
  let raf = 0, last = 0;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const x = sx.step(dt), y = sy.step(dt);
    el.style.transform = `translate3d(${x}px,${y}px,0)`;
    if (inner) inner.style.transform =
      `translate3d(${x * 0.45}px,${y * 0.45}px,0)`;
    raf = sx.moving || sy.moving ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  const go = () => { if (!raf) raf = requestAnimationFrame(tick); };
  const onMove = (e) => {
    const r = el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - sx.value;
    const cy = r.top + r.height / 2 - sy.value;
    const dx = e.clientX - cx, dy = e.clientY - cy;
    const reach = Math.max(r.width, r.height) * (0.5 + REACH);
    const near = Math.hypot(dx, dy) < reach;
    const clamp = (v) => Math.max(-MAX, Math.min(MAX, v * PULL));
    sx.target = near ? clamp(dx) : 0;
    sy.target = near ? clamp(dy) : 0;
    go();
  };
  const reset = () => { sx.target = 0; sy.target = 0; go(); };
  addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', reset);
  el.addEventListener('blur', reset);
  return () => removeEventListener('pointermove', onMove);
}
