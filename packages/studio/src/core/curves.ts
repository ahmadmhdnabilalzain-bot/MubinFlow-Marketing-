// M1: curves. The presets of ../easing.ts re-exported unchanged, the
// published sets, a checked custom bezier, linear through points, and
// steps. Springs are in spring.ts. Pure functions of progress 0..1.
import { clamp, type Bezier } from '../easing';

export {
  EASE_PRESETS, EASE_NAMES, bezier, ease, clamp, lerp, progress,
  type Bezier, type EaseName,
} from '../easing';

/** Carbon motion curves (the @carbon/motion package, values only). */
export const CARBON = {
  productive: {
    standard: [0.2, 0, 0.38, 0.9],
    entrance: [0, 0, 0.38, 0.9],
    exit: [0.2, 0, 1, 0.9],
  },
  expressive: {
    standard: [0.4, 0.14, 0.3, 1],
    entrance: [0, 0, 0.3, 1],
    exit: [0.4, 0.14, 1, 1],
  },
} as const satisfies Record<string, Record<string, Bezier>>;

/** Carbon duration tokens in milliseconds. */
export const CARBON_DURATIONS_MS = {
  'fast-01': 70, 'moderate-01': 150, 'slow-01': 400,
} as const;

/** Milliseconds to whole frames: round(ms x fps / 1000). */
export const msToFrames = (ms: number, fps = 30): number =>
  Math.round((ms * fps) / 1000);

/** A custom bezier; x values must lie in 0..1, y may leave it. */
export function cubicBezier(
  x1: number, y1: number, x2: number, y2: number,
): Bezier {
  const all = [x1, y1, x2, y2];
  if (!all.every(Number.isFinite)) {
    throw new RangeError('bezier: every value must be a finite number');
  }
  if (x1 < 0 || x1 > 1 || x2 < 0 || x2 > 1) {
    throw new RangeError('bezier: x1 and x2 must lie within 0 to 1');
  }
  return [x1, y1, x2, y2];
}

export type Point = readonly [number, number];

/** Linear interpolation through points; x rises from 0 to 1. */
export function linearThrough(points: readonly Point[]): (p: number) => number {
  if (points.length < 2) throw new RangeError('linear: two points at least');
  const first = points[0] as Point;
  const last = points[points.length - 1] as Point;
  if (first[0] !== 0 || last[0] !== 1) {
    throw new RangeError('linear: x must start at 0 and end at 1');
  }
  for (let i = 1; i < points.length; i++) {
    if ((points[i] as Point)[0] <= (points[i - 1] as Point)[0]) {
      throw new RangeError('linear: x must rise strictly');
    }
  }
  return (p: number): number => {
    const x = clamp(p, 0, 1);
    let i = 1;
    while (i < points.length - 1 && x > (points[i] as Point)[0]) i++;
    const a = points[i - 1] as Point;
    const b = points[i] as Point;
    return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  };
}

export type StepJump = 'end' | 'start' | 'both' | 'none';

/** Stepped value for progress p: n steps; jump as the CSS rules. */
export function steps(
  n: number, jump: StepJump = 'end',
): (p: number) => number {
  if (!Number.isInteger(n) || n < 1) throw new RangeError('steps: n >= 1');
  if (jump === 'none' && n < 2) throw new RangeError('steps: none needs 2');
  const levels = jump === 'both' ? n + 1 : jump === 'none' ? n - 1 : n;
  const lift = jump === 'start' || jump === 'both' ? 1 : 0;
  return (p: number): number => {
    const x = clamp(p, 0, 1);
    if (x >= 1) return 1;
    return Math.min(1, (Math.floor(x * n) + lift) / levels);
  };
}

/** True when the curve never goes down, sampled at `n` points. */
export function isMonotone(f: (p: number) => number, n = 200): boolean {
  let prev = f(0);
  for (let i = 1; i <= n; i++) {
    const v = f(i / n);
    if (v < prev - 1e-9) return false;
    prev = v;
  }
  return true;
}

/** Highest value of the curve over 0..1 (overshoot shows above 1). */
export function peakOf(f: (p: number) => number, n = 400): number {
  let m = -Infinity;
  for (let i = 0; i <= n; i++) m = Math.max(m, f(i / n));
  return m;
}
