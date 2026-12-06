// Measurements used by the sound tests: short-window RMS envelope,
// peak position, span above a floor, and levels.
import { SAMPLE_RATE } from '../../src/sound/rng';
import type { Stereo } from '../../src/sound/wav';

export const mono = (s: Stereo): Float32Array =>
  s.left.map((v, i) => (v + (s.right[i] ?? 0)) / 2);

/** RMS in 25 ms windows every 1 ms; returns [times (s), rms]. */
export function envelope(x: Float32Array, rate = SAMPLE_RATE) {
  const w = Math.round(rate * 0.025);
  const hop = Math.round(rate * 0.001);
  const t: number[] = [];
  const v: number[] = [];
  for (let i = 0; i + w <= x.length; i += hop) {
    let s = 0;
    for (let k = 0; k < w; k++) s += (x[i + k] ?? 0) ** 2;
    t.push((i + w / 2) / rate);
    v.push(Math.sqrt(s / w));
  }
  return { t, v };
}

export function peakTime(x: Float32Array, rate = SAMPLE_RATE): number {
  const e = envelope(x, rate);
  let best = 0;
  e.v.forEach((a, i) => { if (a > (e.v[best] as number)) best = i; });
  return e.t[best] as number;
}

/** First and last time the envelope is within `db` of its peak. */
export function span(x: Float32Array, db: number, rate = SAMPLE_RATE) {
  const e = envelope(x, rate);
  let top = 0;
  for (const a of e.v) top = Math.max(top, a);
  const lim = top * 10 ** (-db / 20);
  const idx = e.v.map((a, i) => (a >= lim ? i : -1)).filter((i) => i >= 0);
  return { from: e.t[idx[0] as number] as number,
    to: e.t[idx[idx.length - 1] as number] as number };
}

export const peakDb = (s: Stereo): number => {
  let p = 0;
  for (const a of [s.left, s.right]) {
    for (const v of a) p = Math.max(p, Math.abs(v));
  }
  return 20 * Math.log10(p);
};

export function rmsDb(x: Float32Array): number {
  let s = 0;
  for (const v of x) s += v * v;
  return 10 * Math.log10(s / Math.max(1, x.length) + 1e-20);
}
