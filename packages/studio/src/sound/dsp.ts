// Small signal toolbox: biquad filters (RBJ cookbook forms), envelopes,
// glides and level helpers. Pure functions of their arguments.
import { SAMPLE_RATE } from './rng';

export type FilterKind = 'lowpass' | 'highpass' | 'bandpass';

export class Biquad {
  private b0 = 1; private b1 = 0; private b2 = 0;
  private a1 = 0; private a2 = 0;
  private x1 = 0; private x2 = 0; private y1 = 0; private y2 = 0;

  constructor(kind: FilterKind, hz: number, q = 0.7071) {
    this.set(kind, hz, q);
  }

  set(kind: FilterKind, hz: number, q = 0.7071): void {
    const f = Math.min(Math.max(hz, 10), SAMPLE_RATE * 0.45);
    const w = (2 * Math.PI * f) / SAMPLE_RATE;
    const c = Math.cos(w);
    const al = Math.sin(w) / (2 * q);
    const a0 = 1 + al;
    if (kind === 'lowpass') {
      this.b0 = (1 - c) / 2; this.b1 = 1 - c; this.b2 = (1 - c) / 2;
    } else if (kind === 'highpass') {
      this.b0 = (1 + c) / 2; this.b1 = -(1 + c); this.b2 = (1 + c) / 2;
    } else {
      this.b0 = al; this.b1 = 0; this.b2 = -al;
    }
    this.b0 /= a0; this.b1 /= a0; this.b2 /= a0;
    this.a1 = (-2 * c) / a0; this.a2 = (1 - al) / a0;
  }

  process(x: number): number {
    const y = this.b0 * x + this.b1 * this.x1 + this.b2 * this.x2
      - this.a1 * this.y1 - this.a2 * this.y2;
    this.x2 = this.x1; this.x1 = x; this.y2 = this.y1; this.y1 = y;
    return y;
  }
}

export const dbToGain = (db: number): number => 10 ** (db / 20);
export const gainToDb = (g: number): number =>
  20 * Math.log10(Math.max(g, 1e-12));
export const clamp = (x: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, x));

/** Sine-squared window: 0 at both ends, 1 in the middle. */
export const sinSq = (u: number): number =>
  u <= 0 || u >= 1 ? 0 : Math.sin(Math.PI * u) ** 2;

/** Linear attack then exponential decay (tau in seconds). */
export function attackDecay(t: number, attack: number, tau: number): number {
  if (t < 0) return 0;
  return t < attack ? t / attack : Math.exp(-(t - attack) / tau);
}

/** Exponential glide from f0 to f1 over `span` seconds, then held. */
export const glideHz = (t: number, f0: number, f1: number, span: number)
  : number => f1 + (f0 - f1) * Math.exp(-t / span);

/** Peak absolute value. */
export function peakOf(a: Float32Array): number {
  let p = 0;
  for (let i = 0; i < a.length; i++) p = Math.max(p, Math.abs(a[i] ?? 0));
  return p;
}

/** Raised-cosine fade out over the last `n` samples, in place. */
export function fadeTail(a: Float32Array, n: number): void {
  const m = Math.min(n, a.length);
  for (let i = 0; i < m; i++) {
    const k = a.length - m + i;
    a[k] = (a[k] ?? 0) * (0.5 + 0.5 * Math.cos((Math.PI * (i + 1)) / m));
  }
}
