// One clock for the whole page: intro time, pointer, smoothed pointer.
import { freeze, fixedMouse, reduced, INTRO_END } from './params.js';

const start = performance.now();
export const pointer = {
  x: fixedMouse ? fixedMouse[0] : 0.68,
  y: fixedMouse ? fixedMouse[1] : 0.42,
  sx: fixedMouse ? fixedMouse[0] : 0.68,
  sy: fixedMouse ? fixedMouse[1] : 0.42,
  px: fixedMouse ? fixedMouse[0] * innerWidth : innerWidth * 0.68,
  py: fixedMouse ? fixedMouse[1] * innerHeight : innerHeight * 0.42,
  active: !!fixedMouse,
};

export function introTime() {
  if (reduced) return INTRO_END + 1;
  if (freeze !== null) return freeze;
  return (performance.now() - start) / 1000;
}

if (!fixedMouse) {
  addEventListener('pointermove', (e) => {
    pointer.x = e.clientX / innerWidth;
    pointer.y = e.clientY / innerHeight;
    pointer.px = e.clientX;
    pointer.py = e.clientY;
    pointer.active = true;
  }, { passive: true });
}

// Smooth the pointer; idle (or touch) wanders slowly on its own.
export function stepPointer(dt, time) {
  if (!pointer.active && !fixedMouse) {
    pointer.x = 0.62 + Math.sin(time * 0.31) * 0.2;
    pointer.y = 0.42 + Math.cos(time * 0.23) * 0.14;
  }
  const k = 1 - Math.exp(-dt * 7);
  pointer.sx += (pointer.x - pointer.sx) * k;
  pointer.sy += (pointer.y - pointer.sy) * k;
}

export const ease = {
  out: (t) => 1 - (1 - Math.min(1, Math.max(0, t))) ** 3,
  io: (t) => {
    const x = Math.min(1, Math.max(0, t));
    return x * x * (3 - 2 * x);
  },
};
