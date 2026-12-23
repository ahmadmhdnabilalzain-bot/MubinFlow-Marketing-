// Measures of one generated audio file, made by FFmpeg: decoded
// samples for silence and clipping, the EBU R128 meter for integrated
// loudness and true peak. Nothing here judges; take-check.ts does.
import { spawn } from "node:child_process";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

/** Sample rate the take is decoded at, for every measure. */
export const MEASURE_RATE = 48_000;
/** Length of one window, in seconds, for the silence scan. */
export const WINDOW_SECONDS = 0.02;
/** A window whose RMS is under this (dBFS) counts as silent. */
export const SILENCE_FLOOR_DB = -50;
/** A sample whose size is at or over this is at full scale. */
export const CLIP_LEVEL = 0.999;

/** What FFmpeg printed and wrote for one run. */
type Ran = { code: number; out: Buffer; err: string };

/** Runs FFmpeg with the bytes on its input; never hides a failure. */
function ffmpeg(args: string[], bytes: Uint8Array): Promise<Ran> {
  return new Promise((done, fail) => {
    const all = ["-hide_banner", "-nostats", "-i", "pipe:0", ...args];
    const p = spawn("ffmpeg", all, { stdio: ["pipe", "pipe", "pipe"],
      ...ffLimit("ffmpeg", all) });
    const out: Buffer[] = [];
    let err = "";
    p.stdout.on("data", (b: Buffer) => out.push(b));
    p.stderr.on("data", (b: Buffer) => { err += b.toString(); });
    p.on("error", (e) => fail(new Error(`ffmpeg did not start: ${
      e.message}`)));
    p.on("close", (code) => done({ code: code ?? -1,
      out: Buffer.concat(out), err }));
    p.stdin.on("error", () => { /* closed early: the code says why */ });
    p.stdin.end(Buffer.from(bytes));
  });
}

/** What the samples show. */
export type SampleFacts = {
  seconds: number; leadSilence: number; trailSilence: number;
  /** Silent runs inside the sound, in seconds, longest last. */
  gaps: number[]; clipped: number;
};

const dbOf = (x: number) => 20 * Math.log10(Math.max(x, 1e-9));

/** Reads the samples: length, silence at both ends, silent runs. */
export function readSamples(pcm: Float32Array, minGap: number):
SampleFacts {
  const win = Math.round(MEASURE_RATE * WINDOW_SECONDS);
  const silent: boolean[] = [];
  let clipped = 0;
  for (let at = 0; at < pcm.length; at += win) {
    let sum = 0;
    const end = Math.min(at + win, pcm.length);
    for (let i = at; i < end; i += 1) {
      const v = pcm[i] ?? 0;
      sum += v * v;
      if (Math.abs(v) >= CLIP_LEVEL) clipped += 1;
    }
    silent.push(dbOf(Math.sqrt(sum / (end - at))) < SILENCE_FLOOR_DB);
  }
  const first = silent.indexOf(false);
  const last = silent.lastIndexOf(false);
  if (first < 0) return { seconds: pcm.length / MEASURE_RATE,
    leadSilence: pcm.length / MEASURE_RATE, trailSilence: 0, gaps: [],
    clipped };
  const gaps: number[] = [];
  let run = 0;
  for (let i = first; i <= last; i += 1) {
    if (silent[i]) { run += 1; continue; }
    if (run * WINDOW_SECONDS >= minGap) gaps.push(run * WINDOW_SECONDS);
    run = 0;
  }
  return { seconds: pcm.length / MEASURE_RATE,
    leadSilence: first * WINDOW_SECONDS,
    trailSilence: (silent.length - 1 - last) * WINDOW_SECONDS,
    gaps: gaps.sort((a, b) => a - b), clipped };
}

/** Decodes to mono float samples. */
export async function decode(bytes: Uint8Array): Promise<Float32Array> {
  const r = await ffmpeg(["-f", "f32le", "-ac", "1", "-ar",
    String(MEASURE_RATE), "pipe:1"], bytes);
  if (r.code !== 0 || r.out.length === 0) {
    throw new Error(`ffmpeg could not read the audio: ${
      r.err.trim().split("\n").pop() ?? "no message"}`);
  }
  const copy = r.out.buffer.slice(r.out.byteOffset,
    r.out.byteOffset + r.out.length - (r.out.length % 4));
  return new Float32Array(copy);
}

/** Integrated loudness (LUFS) and true peak (dBTP) by the R128 meter. */
export async function loudness(bytes: Uint8Array):
Promise<{ lufs: number; truePeak: number }> {
  const r = await ffmpeg(["-af", "ebur128=peak=true", "-f", "null", "-"],
    bytes);
  const sum = r.err.slice(r.err.lastIndexOf("Summary:"));
  const lufs = /I:\s+(-?[\d.]+|-inf)\s+LUFS/.exec(sum)?.[1];
  const peak = /True peak:[\s\S]*?Peak:\s+(-?[\d.]+|-inf)\s+dBFS/
    .exec(sum)?.[1];
  if (r.code !== 0 || lufs === undefined || peak === undefined) {
    throw new Error("ffmpeg gave no loudness reading for the audio");
  }
  const num = (s: string) => (s === "-inf" ? -120 : Number(s));
  return { lufs: num(lufs), truePeak: num(peak) };
}
