// Easing: cubic-bezier presets and a damped spring. Pure functions.
// The presets are the curve library of skills/motion-design
// (easing-and-springs.md); the maths is the standard cubic solve.

export type Bezier = readonly [number, number, number, number];

export const EASE_PRESETS = {
  linear: [0, 0, 1, 1],
  standard: [0.2, 0, 0, 1],
  decelerate: [0, 0, 0, 1],
  accelerate: [0.3, 0, 1, 1],
  emphasised: [0.05, 0.7, 0.1, 1],
  emphasisedOut: [0.3, 0, 0.8, 0.15],
  expoOut: [0.16, 1, 0.3, 1],
  sineInOut: [0.37, 0, 0.63, 1],
  backOut: [0.34, 1.56, 0.64, 1],
} as const satisfies Record<string, Bezier>;

export type EaseName = keyof typeof EASE_PRESETS;
export const EASE_NAMES = Object.keys(EASE_PRESETS) as EaseName[];

export const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

export const lerp = (a: number, b: number, p: number): number =>
  a + (b - a) * p;

function axis(a: number, b: number, s: number): number {
  const u = 1 - s;
  return 3 * u * u * s * a + 3 * u * s * s * b + s * s * s;
}

function slope(a: number, b: number, s: number): number {
  const u = 1 - s;
  return 3 * u * u * a + 6 * u * s * (b - a) + 3 * s * s * (1 - b);
}

// Solves x(s) = x for s by Newton steps, then bisection as a guard.
function solveS(x1: number, x2: number, x: number): number {
  let s = x;
  for (let i = 0; i < 8; i++) {
    const d = slope(x1, x2, s);
    if (Math.abs(d) < 1e-6) break;
    s -= (axis(x1, x2, s) - x) / d;
  }
  if (s >= 0 && s <= 1 && Math.abs(axis(x1, x2, s) - x) < 1e-6) return s;
  let lo = 0;
  let hi = 1;
  for (let i = 0; i < 40; i++) {
    s = (lo + hi) / 2;
    if (axis(x1, x2, s) < x) lo = s;
    else hi = s;
  }
  return s;
}

/** Eased value for progress p in 0..1. y may overshoot 0..1. */
export function bezier(c: Bezier, p: number): number {
  const x = clamp(p, 0, 1);
  if (x === 0 || x === 1) return x;
  return axis(c[1], c[3], solveS(c[0], c[2], x));
}

export function ease(name: EaseName, p: number): number {
  return bezier(EASE_PRESETS[name], p);
}

export interface Spring {
  readonly stiffness: number;
  readonly damping: number;
  readonly mass?: number;
}

// The house spring of easing-and-springs.md: quick, a small overshoot.
export const SPRING_HOUSE: Spring = { stiffness: 200, damping: 20 };
export const SPRING_CARD: Spring = { stiffness: 200, damping: 28 };

/** Damped spring from 0 to 1 at time t seconds (closed form). */
export function spring(s: Spring, t: number): number {
  if (t <= 0) return 0;
  const m = s.mass ?? 1;
  const w0 = Math.sqrt(s.stiffness / m);
  const z = s.damping / (2 * Math.sqrt(s.stiffness * m));
  if (z < 1) {
    const wd = w0 * Math.sqrt(1 - z * z);
    const k = (z * w0) / wd;
    const wave = Math.cos(wd * t) + k * Math.sin(wd * t);
    return 1 - Math.exp(-z * w0 * t) * wave;
  }
  return 1 - Math.exp(-w0 * t) * (1 + w0 * t);
}

/** Progress 0..1 of a local frame inside [start, start + length]. */
export function progress(frame: number, start: number, length: number): number {
  if (length <= 0) return frame >= start ? 1 : 0;
  return clamp((frame - start) / length, 0, 1);
}

/** Peak overshoot of a spring as a fraction (0.043 is 4.3 per cent). */
export function springOvershoot(s: Spring): number {
  const z = s.damping / (2 * Math.sqrt(s.stiffness * (s.mass ?? 1)));
  if (z >= 1) return 0;
  return Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z));
}

/** Eased progress of item `index` in a staggered group: item i starts
 * `step` frames after item i - 1 and takes `length` frames. */
export function staggered(
  frame: number, index: number, step: number, length: number,
  name: EaseName = 'expoOut',
): number {
  return ease(name, progress(frame, index * step, length));
}

/** Frames until the last of `count` staggered items is at rest. */
export const staggerSpan = (count: number, step: number, length: number)
  : number => (Math.max(0, count - 1)) * step + length;
