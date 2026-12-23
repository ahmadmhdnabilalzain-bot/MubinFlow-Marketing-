// FFmpeg and ffprobe run as programs; nothing here is a dependency in
// the licence sense. Frames and sound come back as numbers to measure.
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);
const BIG = { maxBuffer: 1 << 28 };

/** Runs a program; stdout and stderr come back as text. */
export async function ff(cmd: string, args: string[]) {
  // vidstab's OpenMP threads make its analysis differ from run to run:
  // one thread, so the same footage gives the same numbers
  const r = await exec(cmd, args, { ...BIG, ...ffLimit(cmd, args),
    env: { ...process.env, OMP_NUM_THREADS: "1" } });
  return { out: String(r.stdout), err: String(r.stderr) };
}

/** Runs ffmpeg quietly and overwrites its output. */
export const ffmpeg = (args: string[]) =>
  ff("ffmpeg", ["-v", "error", "-y", ...args]);

/** Everything a program writes to stdout, as one buffer. */
function collect(cmd: string, args: string[]): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const p = spawn(cmd, args, ffLimit(cmd, args));
    const chunks: Buffer[] = [];
    p.stdout.on("data", (c: Buffer) => chunks.push(c));
    p.stderr.resume(); // unread warnings would stall the program
    p.on("error", reject);
    p.on("close", (code) => (code === 0
      ? resolve(Buffer.concat(chunks))
      : reject(new Error(`${cmd} failed (exit ${code})`))));
  });
}

export type Raw = { w: number; h: number; data: Uint8Array[] };

/** RGB frames (3 bytes a pixel), scaled to w x h. `rate` frames a
 * second are taken (omit it for every frame); `ss` and `t` cut a
 * span; `vf` is a filter run before the scale. */
export async function rgbFrames(file: string, o: { w: number; h: number;
  rate?: number; ss?: number; t?: number; vf?: string }): Promise<Raw> {
  const vf = [o.vf, o.rate ? `fps=${o.rate}` : "",
    `scale=${o.w}:${o.h}:flags=area`, "format=rgb24"]
    .filter(Boolean).join(",");
  const span = [...(o.ss !== undefined ? ["-ss", String(o.ss)] : []),
    ...(o.t !== undefined ? ["-t", String(o.t)] : [])];
  const buf = await collect("ffmpeg", ["-v", "error", ...span, "-i", file,
    "-an", "-vf", vf, "-f", "rawvideo", "-"]);
  const size = o.w * o.h * 3;
  const n = Math.floor(buf.length / size);
  const data = Array.from({ length: n }, (_, i) =>
    new Uint8Array(buf.subarray(i * size, (i + 1) * size)));
  return { w: o.w, h: o.h, data };
}

/** One RGB frame at a time `t` (seconds), scaled. */
export async function rgbAt(file: string, t: number, w: number, h: number,
  vf?: string): Promise<Uint8Array> {
  const r = await rgbFrames(file, { w, h, ss: t, vf: vf ?? "" });
  const f = r.data[0];
  if (!f) throw new Error(`no frame at ${t} s in ${file}`);
  return f;
}

/** Mono sound as floats in -1..1 at `rate`. */
export async function pcm(file: string, rate: number,
  o: { ss?: number; t?: number } = {}): Promise<Float32Array> {
  const span = [...(o.ss !== undefined ? ["-ss", String(o.ss)] : []),
    ...(o.t !== undefined ? ["-t", String(o.t)] : [])];
  const buf = await collect("ffmpeg", ["-v", "error", ...span, "-i", file,
    "-vn", "-ac", "1", "-ar", String(rate), "-f", "f32le", "-"]);
  const copy = new Uint8Array(buf);
  return new Float32Array(copy.buffer, 0, Math.floor(copy.length / 4));
}

/** A fraction such as "30000/1001" as a number. */
export function ratio(v: string | number | undefined): number {
  const [a, b] = String(v ?? "0").split("/").map(Number);
  return b ? (a ?? 0) / b : (a ?? 0);
}
