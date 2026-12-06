// M1: damped springs, solved in closed form (no stepping), so a
// fractional frame is exact. A spring goes from 0 to 1 from rest.
import { clamp } from '../easing';

export interface SpringSpec {
  readonly mass?: number;
  readonly stiffness: number;
  readonly damping: number;
}

/** Share of the move left over that counts as at rest (1 per cent). */
export const REST_THRESHOLD = 0.01;

function check(s: SpringSpec): { w: number; z: number } {
  const m = s.mass ?? 1;
  if (!(m > 0) || !(s.stiffness > 0) || !(s.damping >= 0)) {
    throw new RangeError('spring: mass and stiffness above 0, damping >= 0');
  }
  const w = Math.sqrt(s.stiffness / m);
  return { w, z: s.damping / (2 * Math.sqrt(s.stiffness * m)) };
}

/** Damping ratio z = c / (2 sqrt(k m)). */
export const dampingRatio = (s: SpringSpec): number => check(s).z;

/** Value at normalised time tau = w t for damping ratio z (from 0 to 1). */
function unit(z: number, tau: number): number {
  if (tau <= 0) return 0;
  if (Math.abs(z - 1) < 1e-6) return 1 - Math.exp(-tau) * (1 + tau);
  if (z < 1) {
    const d = Math.sqrt(1 - z * z);
    const wave = Math.cos(d * tau) + ((z / d) * Math.sin(d * tau));
    return 1 - Math.exp(-z * tau) * wave;
  }
  const q = Math.sqrt(z * z - 1);
  const r1 = -(z - q);
  const r2 = -(z + q);
  return 1 - (r2 * Math.exp(r1 * tau) - r1 * Math.exp(r2 * tau)) / (r2 - r1);
}

/** Spring value at t seconds. Exact for any real t. */
export function springValue(s: SpringSpec, t: number): number {
  const { w, z } = check(s);
  return unit(z, w * t);
}

/** Spring value at a frame (may be fractional). */
export const springAt = (s: SpringSpec, frame: number, fps = 30): number =>
  springValue(s, frame / fps);

/** Normalised time after which |value - 1| stays within `thr`. */
function restTau(z: number, thr: number): number {
  const top = Math.min(4000, 40 / Math.max(z, 0.01) + 40);
  const step = 0.01;
  let last = 0;
  for (let tau = 0; tau <= top; tau += step) {
    if (Math.abs(unit(z, tau) - 1) > thr) last = tau;
  }
  let lo = last;
  let hi = last + step;
  for (let i = 0; i < 50; i++) {
    const mid = (lo + hi) / 2;
    if (Math.abs(unit(z, mid) - 1) > thr) lo = mid;
    else hi = mid;
  }
  return hi;
}

/** Seconds until the spring stays within `thr` of its target. */
export function restSeconds(s: SpringSpec, thr = REST_THRESHOLD): number {
  const { w, z } = check(s);
  return restTau(z, thr) / w;
}

/** First whole frame from which the spring stays within `thr`. */
export function framesToRest(
  s: SpringSpec, fps = 30, thr = REST_THRESHOLD,
): number {
  return Math.ceil(restSeconds(s, thr) * fps - 1e-9);
}

/** Peak overshoot as a fraction (0.043 is 4.3 per cent). */
export function peakOvershoot(s: SpringSpec): number {
  const { z } = check(s);
  if (z >= 1) return 0;
  return Math.exp((-Math.PI * z) / Math.sqrt(1 - z * z));
}

/** Frame (fractional) of the first and highest peak, or null if none. */
export function peakFrame(s: SpringSpec, fps = 30): number | null {
  const { w, z } = check(s);
  if (z >= 1 || peakOvershoot(s) < 1e-4) return null;
  return (Math.PI / (w * Math.sqrt(1 - z * z))) * fps;
}

/** Friendly spring: bounce 0..1, and the frames until it is at rest. */
export function springByBounce(
  bounce: number, durationFrames: number, fps = 30,
): Required<SpringSpec> {
  if (!(durationFrames > 0)) throw new RangeError('duration above 0');
  const z = 1 - 0.95 * clamp(bounce, 0, 1);
  const w = restTau(z, REST_THRESHOLD) / (durationFrames / fps);
  return { mass: 1, stiffness: w * w, damping: 2 * z * w };
}
