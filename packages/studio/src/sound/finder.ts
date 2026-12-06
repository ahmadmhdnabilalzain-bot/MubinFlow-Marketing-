// Beat finder for decoded audio. Onset strength by spectral flux;
// tempo by autocorrelation with a log-Gaussian preference around
// 120 bpm; beats by dynamic programming over the onset strength
// (Ellis, "Beat Tracking by Dynamic Programming", 2007). Written here
// from the published description; no code taken from a library.
import { fft } from './fft';
import { decodeMono } from './wav';

export const ANALYSIS_RATE = 22050;
const WIN = 512;
const HOP = 128;
const HOP_SECONDS = HOP / ANALYSIS_RATE;

export interface Found {
  bpm: number;
  /** Beat times in seconds. */
  beats: number[];
  /** Beat frames at the asked frame rate (rounded from seconds). */
  frames: number[];
}

/** Onset strength: half-wave rectified change of log magnitude. */
export function onsetEnvelope(x: Float32Array): Float64Array {
  const n = Math.max(0, Math.floor((x.length - WIN) / HOP) + 1);
  const prev = new Float64Array(WIN / 2 + 1);
  const out = new Float64Array(n);
  const re = new Float64Array(WIN);
  const im = new Float64Array(WIN);
  for (let t = 0; t < n; t++) {
    for (let i = 0; i < WIN; i++) {
      re[i] = (x[t * HOP + i] ?? 0)
        * (0.5 - 0.5 * Math.cos((2 * Math.PI * i) / WIN));
      im[i] = 0;
    }
    fft(re, im);
    let flux = 0;
    for (let k = 0; k <= WIN / 2; k++) {
      const m = Math.log1p(100 * Math.hypot(re[k] as number, im[k] as number));
      if (t > 0) flux += Math.max(0, m - (prev[k] as number));
      prev[k] = m;
    }
    out[t] = flux;
  }
  return out;
}

function normalise(env: Float64Array): Float64Array {
  const mean = env.reduce((a, b) => a + b, 0) / Math.max(1, env.length);
  const sd = Math.sqrt(env.reduce((a, b) => a + (b - mean) ** 2, 0)
    / Math.max(1, env.length)) || 1;
  return env.map((v) => (v - mean) / sd);
}

/** Tempo in bpm by autocorrelation, parabolic peak, 60 to 180. */
export function estimateTempo(env: Float64Array): number {
  const o = normalise(env);
  const lagOf = (bpm: number) => 60 / bpm / HOP_SECONDS;
  const lo = Math.floor(lagOf(180));
  const hi = Math.ceil(lagOf(60));
  const ac: number[] = [];
  for (let l = lo - 1; l <= hi + 1; l++) {
    let s = 0;
    for (let i = 0; i + l < o.length; i++) s += (o[i] as number)
      * (o[i + l] as number);
    ac.push(s / Math.max(1, o.length - l));
  }
  let best = lo;
  let bestScore = -Infinity;
  const at = (l: number) => [-1, 0, 1].reduce((t, d) => t + Math.max(0,
    ac[Math.round(l) + d - lo + 1] ?? 0), 0);
  for (let l = lo; l <= hi; l++) {
    const bpm = 60 / (l * HOP_SECONDS);
    const prior = Math.exp(-0.5 * (Math.log2(bpm / 120) / 1.0) ** 2);
    const score = (ac[l - lo + 1] as number) * prior;
    if (score > bestScore) { bestScore = score; best = l; }
  }
  const half = Math.round(best / 2);
  if (half >= lo && at(half) >= 0.8 * at(best)) best = half;
  const a = ac[best - lo] as number;
  const b = ac[best - lo + 1] as number;
  const c = ac[best - lo + 2] as number;
  const d = a - 2 * b + c;
  const shift = d !== 0 ? (0.5 * (a - c)) / d : 0;
  return 60 / ((best + shift) * HOP_SECONDS);
}

/** Beat positions (in envelope steps) by dynamic programming. */
export function trackBeats(env: Float64Array, bpm: number): number[] {
  const o = normalise(env);
  const period = 60 / bpm / HOP_SECONDS;
  const score = new Float64Array(o.length);
  const back = new Int32Array(o.length).fill(-1);
  const alpha = 100;
  for (let t = 0; t < o.length; t++) {
    let best = 0;
    let arg = -1;
    for (let p = Math.floor(t - 2 * period); p <= t - period / 2; p++) {
      if (p < 0) continue;
      const v = (score[p] as number)
        - alpha * Math.log((t - p) / period) ** 2;
      if (v > best) { best = v; arg = p; }
    }
    score[t] = (o[t] as number) + best;
    back[t] = arg;
  }
  const tailStart = Math.max(0, o.length - Math.ceil(period));
  let end = tailStart;
  for (let t = tailStart; t < o.length; t++) {
    if ((score[t] as number) > (score[end] as number)) end = t;
  }
  const beats: number[] = [];
  for (let t = end; t >= 0; t = back[t] as number) beats.unshift(t);
  return beats;
}

/** Moves each beat to the strongest onset within a tenth of a beat. */
function snapToPeaks(steps: number[], env: Float64Array, bpm: number)
  : number[] {
  const reach = Math.max(2, Math.round(60 / bpm / HOP_SECONDS / 10));
  return steps.map((s) => {
    let best = s;
    for (let k = s - reach; k <= s + reach; k++) {
      if ((env[k] ?? 0) > (env[best] ?? 0)) best = k;
    }
    return best;
  });
}

/** Drops beats the chain was forced to place where nothing sounds:
 * those whose onset strength is under a quarter of the median. */
function keepStrong(steps: number[], env: Float64Array, bpm: number)
  : number[] {
  const reach = Math.round(60 / bpm / HOP_SECONDS / 8);
  const peak = (s: number) => {
    let m = 0;
    for (let k = s - reach; k <= s + reach; k++) m = Math.max(m, env[k] ?? 0);
    return m;
  };
  const strength = steps.map(peak);
  const sorted = [...strength].sort((a, b) => a - b);
  const median = sorted[Math.floor(sorted.length / 2)] ?? 0;
  return steps.filter((_, i) => (strength[i] as number) >= 0.25 * median);
}

/** Seconds added to the centre of the window of a flux peak to give the
 * onset: measured on click tracks of known time (see the tests). */
export const FLUX_BIAS = 0.0068;

/** Finds tempo and beats in mono samples at ANALYSIS_RATE. */
export function findBeats(x: Float32Array, fps: number): Found {
  const env = onsetEnvelope(x);
  const rough = estimateTempo(env);
  const steps = keepStrong(snapToPeaks(trackBeats(env, rough), env, rough),
    env, rough);
  const sec = steps.map((s) => (s * HOP + WIN / 2) / ANALYSIS_RATE
    + FLUX_BIAS);
  const bpm = refineTempo(sec, rough);
  return { bpm, beats: sec,
    frames: sec.map((s) => Math.round(s * fps)) };
}

/** Least-squares line through beat index and time: its slope is the
 * period, so the tempo is exact to the data, not to a lag step. */
function refineTempo(sec: number[], fallback: number): number {
  const n = sec.length;
  if (n < 4) return fallback;
  const mi = (n - 1) / 2;
  const mt = sec.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  sec.forEach((t, i) => { num += (i - mi) * (t - mt); den += (i - mi) ** 2; });
  return 60 / (num / den);
}

/** Decodes a music file with FFmpeg, then finds its tempo and beats. */
export async function findBeatsInFile(file: string, fps: number)
  : Promise<Found> {
  return findBeats(await decodeMono(file, ANALYSIS_RATE), fps);
}
