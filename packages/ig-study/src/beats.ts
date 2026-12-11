// Tempo by onset detection, and whether the cuts land on the beat.
// ffmpeg gives mono 8 kHz samples; the rest is arithmetic here.
import { run } from "./ff";
import type { BeatReading } from "./dossier-types";

const RATE = 8000;
const HOP = 80; // 10 ms
const MIN_BPM = 60;
const MAX_BPM = 180;
const ON_BEAT_S = 0.1;

async function samples(file: string): Promise<Float32Array> {
  const { out } = await run("ffmpeg", ["-v", "error", "-i", file, "-vn",
    "-ac", "1", "-ar", String(RATE), "-f", "s16le", "-"]);
  const n = Math.floor(out.length / 2);
  const x = new Float32Array(n);
  for (let i = 0; i < n; i++) x[i] = out.readInt16LE(i * 2) / 32768;
  return x;
}

/** Onset strength per 10 ms: the rise of the energy envelope. */
export function onsetStrength(x: Float32Array): number[] {
  const env: number[] = [];
  for (let o = 0; o + HOP <= x.length; o += HOP) {
    let s = 0;
    for (let i = o; i < o + HOP; i++) s += x[i]! * x[i]!;
    env.push(Math.sqrt(s / HOP));
  }
  return env.map((v, i) => i === 0 ? 0 : Math.max(0, v - env[i - 1]!));
}

/** The tempo whose beat period best matches the onsets, or null. */
export function tempo(on: number[]): { bpm: number; lag: number } | null {
  const total = on.reduce((a, b) => a + b, 0);
  if (on.length < 100 || total < 0.05) return null;
  const hz = RATE / HOP;
  let best = { lag: 0, v: 0 };
  for (let lag = Math.round(hz * 60 / MAX_BPM);
    lag <= Math.round(hz * 60 / MIN_BPM); lag++) {
    let v = 0;
    for (let i = lag; i < on.length; i++) v += on[i]! * on[i - lag]!;
    v /= on.length - lag;
    if (v > best.v) best = { lag, v };
  }
  return best.lag ? { bpm: Math.round(60 * hz / best.lag), lag: best.lag }
    : null;
}

/** Beat times (s): the grid of the tempo at the phase with most onset. */
export function beatGrid(on: number[], lag: number): number[] {
  const hz = RATE / HOP;
  let phase = 0;
  let top = -1;
  for (let p = 0; p < lag; p++) {
    let s = 0;
    for (let i = p; i < on.length; i += lag) s += on[i]!;
    if (s > top) { top = s; phase = p; }
  }
  const out: number[] = [];
  for (let i = phase; i < on.length; i += lag) out.push(i / hz);
  return out;
}

export function cutsOnBeat(cuts: number[], beats: number[]): number | null {
  if (cuts.length === 0 || beats.length === 0) return null;
  const hit = cuts.filter((c) =>
    beats.some((b) => Math.abs(b - c) <= ON_BEAT_S)).length;
  return hit / cuts.length;
}

/** Tempo and cut alignment of a file's sound; `cuts` are the shot
 * starts after the first, in seconds. */
export async function readBeats(file: string, cuts: number[]):
Promise<BeatReading> {
  const on = onsetStrength(await samples(file));
  const t = tempo(on);
  if (!t) return { bpm: null, cutsOnBeat: null };
  return { bpm: t.bpm, cutsOnBeat: cutsOnBeat(cuts,
    beatGrid(on, t.lag)) };
}
