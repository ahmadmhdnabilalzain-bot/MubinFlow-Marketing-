// The seven recipes. Each returns the dry mono cue of exactly `n`
// samples, peaking where `peakAt` says. Frequencies and times are the
// designer's choices; the mathematics is textbook.
import { Biquad, attackDecay, fadeTail, glideHz, sinSq } from './dsp';
import { Rng, SAMPLE_RATE as SR } from './rng';

export type CueType = 'whoosh' | 'hit' | 'tick' | 'pop' | 'riser' | 'sub'
  | 'click';
export const CUE_TYPES: CueType[] = ['whoosh', 'hit', 'tick', 'pop',
  'riser', 'sub', 'click'];

/** Where the cue peaks, as a share of its length (0 start, 1 end). */
export const PEAK_SHARE: Record<CueType, number> = {
  whoosh: 0.5, hit: 0, tick: 0, pop: 0, riser: 1, sub: 0.5, click: 0,
};

type Fn = (n: number, rng: Rng) => Float32Array;
const T = (i: number) => i / SR;
// Decay constant that reaches -30 dB at 80 per cent of the length.
const tauFor = (n: number) => (0.8 * n / SR) / 3.45;

function sweepNoise(n: number, rng: Rng, lo: number, hi: number, q: number,
  env: (u: number) => number): Float32Array {
  const out = new Float32Array(n);
  const bp = new Biquad('bandpass', lo, q);
  const lp = new Biquad('lowpass', 9000, 0.7);
  for (let i = 0; i < n; i++) {
    const u = i / n;
    if (i % 32 === 0) bp.set('bandpass', lo * (hi / lo) ** u, q);
    out[i] = lp.process(bp.process(rng.noise())) * env(u);
  }
  return out;
}

const whoosh: Fn = (n, rng) => {
  const o = sweepNoise(n, rng, 260, 2800, 0.9, (u) => sinSq(u) ** 2);
  fadeTail(o, 64);
  return o;
};

const hit: Fn = (n, rng) => {
  const out = new Float32Array(n);
  const lp = new Biquad('lowpass', 1400, 0.7);
  const tau = tauFor(n);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = T(i);
    ph += (2 * Math.PI * glideHz(t, 150, 46, 0.03)) / SR;
    const body = Math.sin(ph) * attackDecay(t, 0.0008, tau);
    const thump = lp.process(rng.noise()) * attackDecay(t, 0.0003, 0.012);
    out[i] = body + 0.35 * thump;
  }
  fadeTail(out, Math.round(n * 0.2));
  return out;
};

const tick: Fn = (n, rng) => {
  const out = new Float32Array(n);
  const bp = new Biquad('bandpass', 4200, 1.4);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = T(i);
    ph += (2 * Math.PI * 2100) / SR;
    const air = bp.process(rng.noise()) * attackDecay(t, 0.0002, 0.0035);
    out[i] = air + 0.45 * Math.sin(ph) * attackDecay(t, 0.0002, 0.006);
  }
  fadeTail(out, Math.round(n * 0.3));
  return out;
};

const pop: Fn = (n) => {
  const out = new Float32Array(n);
  const tau = tauFor(n) * 0.8;
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = T(i);
    ph += (2 * Math.PI * glideHz(t, 900, 330, 0.018)) / SR;
    out[i] = Math.sin(ph) * attackDecay(t, 0.0015, tau);
  }
  fadeTail(out, Math.round(n * 0.25));
  return out;
};

const riser: Fn = (n, rng) => {
  const ramp = (u: number) => u ** 3.5;
  const o = sweepNoise(n, rng, 180, 6500, 1.1, ramp);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    ph += (2 * Math.PI * (160 * (6 ** u))) / SR;
    o[i] = (o[i] ?? 0) + 0.5 * Math.sin(ph) * ramp(u);
  }
  fadeTail(o, 144);
  return o;
};

const sub: Fn = (n) => {
  const out = new Float32Array(n);
  let p1 = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n;
    p1 += (2 * Math.PI * (52 - 6 * u)) / SR;
    out[i] = (Math.sin(p1) + 0.18 * Math.sin(2 * p1)) * sinSq(u) ** 1.5;
  }
  return out;
};

const click: Fn = (n, rng) => {
  const out = new Float32Array(n);
  const bp = new Biquad('bandpass', 2600, 2);
  let ph = 0;
  for (let i = 0; i < n; i++) {
    const t = T(i);
    ph += (2 * Math.PI * 1100) / SR;
    out[i] = bp.process(rng.noise()) * attackDecay(t, 0.00005, 0.0018)
      + 0.3 * Math.sin(ph) * attackDecay(t, 0.0001, 0.004);
  }
  fadeTail(out, Math.round(n * 0.3));
  return out;
};

export const RECIPES: Record<CueType, Fn> = {
  whoosh, hit, tick, pop, riser, sub, click,
};
