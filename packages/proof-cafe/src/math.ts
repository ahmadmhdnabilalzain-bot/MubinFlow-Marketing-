// Small pure helpers, tested without a browser.
export const damp = (from: number, to: number, k: number): number =>
  from + (to - from) * Math.min(1, Math.max(0, k));

export const clamp = (x: number, a: number, b: number): number =>
  Math.min(b, Math.max(a, x));

// Adaptive resolution. If frames run slower than the target for a
// moment, drop the pixel ratio a step, never below the floor. It never
// goes back up inside one visit, so it cannot oscillate.
export interface Adapt { ema: number; ratio: number; wait: number }
export const ADAPT = { targetMs: 1000 / 50, step: 0.85, floor: 0.55,
  cooldown: 40, smooth: 0.1 };

export function adapt(s: Adapt, dtMs: number): Adapt {
  const ema = s.ema === 0 ? dtMs : s.ema + (dtMs - s.ema) * ADAPT.smooth;
  const wait = Math.max(0, s.wait - 1);
  if (ema > ADAPT.targetMs && wait === 0 && s.ratio > ADAPT.floor) {
    return { ema, ratio: Math.max(ADAPT.floor, s.ratio * ADAPT.step),
      wait: ADAPT.cooldown };
  }
  return { ema, ratio: s.ratio, wait };
}

// Where the bag points as the story scrolls (p from 0 to 1, radians).
// Front, then a half turn to show the origin card, a hold while it
// is read, then on round to the front again for the roast curve.
export const TURN = { a: 0.2, b: 0.46, c: 0.7, d: 0.92 };
const ease = (x: number): number => x * x * (3 - 2 * x);

export function yawFor(p: number): number {
  const q = clamp(p, 0, 1);
  if (q <= TURN.a) return 0;
  if (q <= TURN.b) return Math.PI * ease((q - TURN.a) / (TURN.b - TURN.a));
  if (q <= TURN.c) return Math.PI;
  if (q <= TURN.d) {
    return Math.PI + Math.PI * ease((q - TURN.c) / (TURN.d - TURN.c));
  }
  return Math.PI * 2;
}

// Which beat of the story is showing at p: 1 hero, 2 origin, 3 roast.
export const beatFor = (p: number): 1 | 2 | 3 =>
  p < 0.3 ? 1 : p < 0.66 ? 2 : 3;
