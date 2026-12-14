// Magnetic pull: elements drift toward the pointer inside a radius.
import { pointer } from './clock.js';
import { coarse, reduced } from './params.js';

const items = new Set();
let running = false;

function frame() {
  for (const it of items) {
    const r = it.el.getBoundingClientRect();
    const cx = r.left + r.width / 2 - it.x;
    const cy = r.top + r.height / 2 - it.y;
    const dx = pointer.px - cx;
    const dy = pointer.py - cy;
    const d = Math.hypot(dx, dy);
    const on = pointer.active && d < it.radius;
    const f = on ? 1 - d / it.radius : 0;
    const tx = Math.max(-it.max, Math.min(it.max, dx * it.pull * f));
    const ty = Math.max(-it.max, Math.min(it.max, dy * it.pull * f));
    it.x += (tx - it.x) * 0.16;
    it.y += (ty - it.y) * 0.16;
    it.el.style.transform = `translate3d(${it.x.toFixed(2)}px,`
      + `${it.y.toFixed(2)}px,0)`;
  }
  requestAnimationFrame(frame);
}

export function magnet(el, { radius = 120, pull = 0.35, max = 14 } = {}) {
  if (coarse || reduced) return () => {};
  const it = { el, radius, pull, max, x: 0, y: 0 };
  items.add(it);
  if (!running) { running = true; requestAnimationFrame(frame); }
  return () => items.delete(it);
}
