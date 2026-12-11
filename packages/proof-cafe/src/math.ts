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
