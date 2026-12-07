// Time remapping as pure numbers: the rate of the footage at each
// output frame, and the source frame it shows. Rates move on smooth
// ramps (smoothstep), never in steps, and the source time is their
// exact integral, so it is continuous and never runs backwards.
export interface Speed {
  /** Rates as multiples of normal speed: 1 is 100 per cent. */
  rateIn: number;
  rateSlow: number;
  rateOut: number;
  /** Output frames at rateIn before the ramp down starts. */
  lead: number;
  ramp: number;
  slow: number;
}

/** Output frame on which each part ends: lead, ramp, slow, ramp. */
export function marks(s: Speed): [number, number, number, number] {
  const a = s.lead;
  const b = a + s.ramp;
  const c = b + s.slow;
  return [a, b, c, c + s.ramp];
}

const smooth = (u: number): number => u * u * (3 - 2 * u);
/** Integral of smooth() from 0 to u. */
const smoothArea = (u: number): number => u ** 3 - (u ** 4) / 2;

/** Rate at output frame f (may be fractional). */
export function rateAt(s: Speed, f: number): number {
  const [a, b, c, d] = marks(s);
  if (f <= a) return s.rateIn;
  if (f < b) {
    return s.rateIn + (s.rateSlow - s.rateIn) * smooth((f - a) / s.ramp);
  }
  if (f <= c) return s.rateSlow;
  if (f < d) {
    return s.rateSlow + (s.rateOut - s.rateSlow) * smooth((f - c) / s.ramp);
  }
  return s.rateOut;
}

/** Area under a ramp from r0 to r1 over `len` frames, up to `u` of it. */
function rampArea(r0: number, r1: number, len: number, u: number): number {
  return len * (r0 * u + (r1 - r0) * smoothArea(u));
}

/** Source frame shown at output frame f, counted from 0. */
export function sourceFrame(s: Speed, f: number): number {
  const [a, b, c, d] = marks(s);
  if (f <= 0) return 0;
  if (f <= a) return s.rateIn * f;
  let t = s.rateIn * a;
  const down = (u: number): number =>
    rampArea(s.rateIn, s.rateSlow, s.ramp, u);
  if (f <= b) return t + down((f - a) / s.ramp);
  t += down(1);
  if (f <= c) return t + s.rateSlow * (f - b);
  t += s.rateSlow * s.slow;
  const up = (u: number): number =>
    rampArea(s.rateSlow, s.rateOut, s.ramp, u);
  if (f <= d) return t + up((f - c) / s.ramp);
  t += up(1);
  return t + s.rateOut * (f - d);
}

/** How far into the slow part f is, 0 to 1 to 0: drives a slow zoom. */
export function slowness(s: Speed, f: number): number {
  const span = s.rateIn - s.rateSlow || 1;
  const v = (s.rateIn - rateAt(s, f)) / span;
  return Math.min(1, Math.max(0, v));
}
