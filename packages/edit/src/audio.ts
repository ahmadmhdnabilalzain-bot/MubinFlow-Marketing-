// Sound as numbers: the clap in a recording, the offset between two
// recordings of one moment, and a beat grid from music. Everything
// reads mono floats and answers in seconds.
import { pcm } from "./ff";

const RATE = 16000;
const HOP = 80;

/** Short-time energy, one value for each `HOP` samples. */
export function envelope(x: Float32Array): Float32Array {
  const n = Math.floor(x.length / HOP);
  const e = new Float32Array(n);
  for (let i = 0; i < n; i++) {
    let s = 0;
    for (let k = 0; k < HOP; k++) s += x[i * HOP + k]! ** 2;
    e[i] = Math.sqrt(s / HOP);
  }
  return e;
}

const SEC = RATE / HOP;

/** Onset of the loudest transient: the first hop where the envelope
 * rises past a third of its peak after being under a tenth of it.
 * Null where the recording is silent or has no clear transient. */
export function clapOnset(env: Float32Array): number | null {
  const peak = Math.max(...env);
  if (!(peak > 1e-3)) return null;
  const at = env.indexOf(peak);
  let i = at;
  while (i > 0 && (env[i - 1] as number) > peak / 10) i--;
  const quiet = i > 0 ? Math.max(...env.slice(Math.max(0, i - 40), i)) : 0;
  return quiet < peak / 3 ? i / SEC : null;
}

export type Offset = { offsetSec: number; confidence: number;
  clapA: number | null; clapB: number | null };

/** Seconds to add to B's time to land on A's: the lag that best
 * matches the two envelopes (normalised), within +-`maxLag` s. The
 * confidence is the peak over the mean of the match: near 1 there is
 * no clear match, above about 5 there is one. */
export function matchEnvelopes(a: Float32Array, b: Float32Array,
  maxLag = 5): { lag: number; confidence: number } {
  const norm = (v: Float32Array) => {
    const m = v.reduce((s, x) => s + x, 0) / v.length;
    return v.map((x) => Math.max(0, x - m));
  };
  const A = norm(a);
  const B = norm(b);
  const L = Math.floor(maxLag * SEC);
  const scores: number[] = [];
  for (let lag = -L; lag <= L; lag++) {
    let s = 0;
    for (let i = Math.max(0, -lag); i < Math.min(B.length, A.length - lag);
      i++) s += A[i + lag]! * B[i]!;
    scores.push(s);
  }
  const best = Math.max(...scores);
  const mean = scores.reduce((s, v) => s + v, 0) / scores.length;
  return { lag: (scores.indexOf(best) - L) / SEC,
    confidence: mean > 0 ? best / mean : 0 };
}

export const readEnvelope = async (file: string) =>
  envelope(await pcm(file, RATE));

/** The offset of recording B against recording A. */
export async function alignByEnvelope(fileA: string, fileB: string):
Promise<Offset> {
  const [a, b] = await Promise.all([readEnvelope(fileA),
    readEnvelope(fileB)]);
  const m = matchEnvelopes(a, b);
  return { offsetSec: m.lag, confidence: m.confidence,
    clapA: clapOnset(a), clapB: clapOnset(b) };
}

export type BeatGrid = { bpm: number; firstBeat: number; period: number;
  beats: number[]; confidence: number };

/** Beats from music: onset strength is the rise of the envelope; the
 * period is the lag (60 to 200 beats a minute) at which that strength
 * repeats most; the phase is the offset at which a comb of beats
 * collects most of it. Confidence is the comb's score over its mean. */
export async function beatGrid(file: string, seconds?: number):
Promise<BeatGrid | null> {
  const env = envelope(await pcm(file, RATE, seconds ? { t: seconds }
    : {}));
  const flux = env.map((v, i) => Math.max(0, v - (env[i - 1] ?? 0)));
  const lagOf = (bpm: number) => Math.round(60 / bpm * SEC);
  let best = { lag: 0, score: -1 };
  for (let lag = lagOf(200); lag <= lagOf(60); lag++) {
    let s = 0;
    for (let i = lag; i < flux.length; i++) s += flux[i]! * flux[i - lag]!;
    if (s > best.score * 1.02) best = { lag, score: s };
  }
  if (best.score <= 0) return null;
  const period = best.lag / SEC;
  let phase = { at: 0, score: -1, sum: 0 };
  for (let o = 0; o < best.lag; o++) {
    let s = 0;
    for (let i = o; i < flux.length; i += best.lag) s += flux[i]!;
    phase.sum += s;
    if (s > phase.score) phase = { at: o, score: s, sum: phase.sum };
  }
  const total = flux.length / SEC;
  const first = phase.at / SEC;
  const beats = Array.from({ length: Math.floor((total - first) / period)
    + 1 }, (_, i) => Number((first + i * period).toFixed(4)));
  return { bpm: 60 / period, firstBeat: first, period, beats,
    confidence: phase.score / (phase.sum / best.lag) };
}

/** The beat nearest to `t`, and how far it is, in seconds. */
export function nearestBeat(g: BeatGrid, t: number):
{ beat: number; off: number } {
  const beat = g.beats.reduce((b, x) => (Math.abs(x - t) < Math.abs(b - t)
    ? x : b), g.beats[0] ?? 0);
  return { beat, off: beat - t };
}
