// M3: settle. An overshoot whose speed matches the move before it
// (a decaying sine driven by the incoming speed) and a bounce made of
// parabolas that lose energy, with the squash that goes with it.
import { clamp } from '../easing';

export interface OvershootParams {
  /** Hertz, 2 to 4. Higher gives a lower overshoot. */
  readonly freq?: number;
  /** Decay per second, 4 to 8. */
  readonly decay?: number;
}

const FREQ = 3;
const DECAY = 5;

/**
 * Offset from the target at t seconds after the move arrives, for an
 * incoming speed `velocity` (units per second): v sin(wt) / e^(dt) / w.
 * The speed at t = 0 is `velocity`, so the join has no kink.
 */
export function overshootOffset(
  velocity: number, t: number, p: OvershootParams = {},
): number {
  if (t <= 0) return 0;
  const w = 2 * Math.PI * (p.freq ?? FREQ);
  return (velocity * Math.sin(w * t)) / Math.exp((p.decay ?? DECAY) * t) / w;
}

/** First and highest overshoot: seconds after arrival, and its size. */
export function overshootPeak(
  velocity: number, p: OvershootParams = {},
): { t: number; offset: number } {
  const w = 2 * Math.PI * (p.freq ?? FREQ);
  const d = p.decay ?? DECAY;
  const t = Math.atan2(w, d) / w;
  return { t, offset: overshootOffset(velocity, t, p) };
}

/** Seconds until the offset stays under `limit` (same units). */
export function overshootRest(
  velocity: number, limit: number, p: OvershootParams = {},
): number {
  const w = 2 * Math.PI * (p.freq ?? FREQ);
  const d = p.decay ?? DECAY;
  return Math.max(0, Math.log(Math.abs(velocity) / (w * limit)) / d);
}

/** Speed (per second) at the end of a curve over `frames`, one-sided. */
export function exitVelocity(
  curve: (p: number) => number, travel: number, frames: number, fps = 30,
): number {
  const h = 1e-4;
  return (travel * (curve(1) - curve(1 - h))) / ((h * frames) / fps);
}

/**
 * A move of `frames` along `curve`, then the overshoot that keeps its
 * exit speed. Value at a frame (may be fractional).
 */
export function moveThenOvershoot(
  from: number, to: number, frames: number,
  curve: (p: number) => number, frame: number,
  p: OvershootParams = {}, fps = 30,
): number {
  const x = to - from;
  if (frame <= frames) return from + x * curve(clamp(frame / frames, 0, 1));
  const v = exitVelocity(curve, x, frames, fps);
  return to + overshootOffset(v, (frame - frames) / fps, p);
}

export interface BounceParams {
  /** 0..1: share of the height lost on each bounce. */
  readonly strength: number;
  /** 2 to 6. */
  readonly bounces: number;
  /** 0 to 4: squash and stretch. 2 gives 0.87 tall at the first hit. */
  readonly squash?: number;
}

interface Leg { start: number; end: number; height: number }

function legs(b: BounceParams): { fall: number; legs: Leg[] } {
  if (!(b.strength >= 0 && b.strength <= 1)) {
    throw new RangeError('strength 0..1');
  }
  if (!Number.isInteger(b.bounces) || b.bounces < 1) {
    throw new RangeError('bounces: a whole number >= 1');
  }
  const heights = Array.from({ length: b.bounces }, (_, k) =>
    (1 - b.strength) ** (k + 1));
  const total = 1 + 2 * heights.reduce((a, h) => a + Math.sqrt(h), 0);
  const fall = 1 / total;
  let at = fall;
  const out = heights.map((h): Leg => {
    const len = 2 * fall * Math.sqrt(h);
    const leg = { start: at, end: at + len, height: h };
    at += len;
    return leg;
  });
  return { fall, legs: out };
}

/**
 * Height above the floor, 1 at the start and 0 on each contact, for
 * progress 0..1. A fall under gravity, then parabolas whose height
 * shrinks and whose time shrinks with its square root.
 */
export function bounceHeight(b: BounceParams, p: number): number {
  const x = clamp(p, 0, 1);
  const { fall, legs: ls } = legs(b);
  if (x < fall) return Math.max(0, 1 - (x / fall) ** 2);
  for (const l of ls) {
    if (x <= l.end) {
      if (!(l.end > l.start)) return 0;
      const u = clamp((x - l.start) / (l.end - l.start), 0, 1);
      return Math.max(0, l.height * (1 - (2 * u - 1) ** 2));
    }
  }
  return 0;
}

/** Progress of the fall: 0 at the start, 1 on the floor, never beyond. */
export const bounceValue = (b: BounceParams, p: number): number =>
  1 - bounceHeight(b, p);

/** Progress values 0..1 of each floor contact (first is the fall). */
export function bounceContacts(b: BounceParams): number[] {
  const { fall, legs: ls } = legs(b);
  return [fall, ...ls.map((l) => l.end)];
}

/** Share of the squash at progress x near one contact (0..1). */
function pulse(x: number, hit: number, span: number): number {
  const d = Math.abs(x - hit) / span;
  return d >= 1 ? 0 : Math.cos((Math.PI / 2) * d) ** 2;
}

/**
 * Width and height scale; their product is 1 (volume is kept). Tall
 * and thin in flight in proportion to speed, flat and wide on contact.
 */
export function squashStretch(
  b: BounceParams, p: number,
): { sx: number; sy: number } {
  const q = b.squash ?? 0;
  const x = clamp(p, 0, 1);
  const hits = bounceContacts(b);
  const span = Math.min(...hits.map((h, i) => h - (hits[i - 1] ?? 0))) * 0.2;
  const unit = 0.065 * q;
  let flat = 0;
  hits.forEach((h, i) => {
    const speed = i === 0 ? 1 : Math.sqrt((1 - b.strength) ** i);
    flat = Math.max(flat, unit * speed * pulse(x, h, span));
  });
  const h = 1e-4;
  const v = Math.abs(bounceHeight(b, x + h) - bounceHeight(b, x - h)) / (2 * h);
  const fast = Math.min(1, v / (2 / (hits[0] as number)));
  const sy = (1 - flat) * (1 + 0.035 * q * fast * (1 - flat / (unit || 1)));
  return { sx: 1 / sy, sy };
}
