// FFmpeg and ffprobe, run as separate programs (free local tools).
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { cpus } from "node:os";
import { promisify } from "node:util";
import { Pool } from "./par";

const exec = promisify(execFile);
const BUF = 1 << 28;

/** Most encodes of this process at once: one a core, unless the
 * operator sets `MARKETING_FFMPEG_MAX`. Pieces side by side must not
 * crowd the machine they share (W-CAPACITY). */
export function encodeLimit(env: NodeJS.ProcessEnv = process.env): number {
  const n = Number(env.MARKETING_FFMPEG_MAX);
  return Number.isInteger(n) && n >= 1 ? n : Math.max(1, cpus().length);
}

const encodes = new Pool(encodeLimit());

export async function ffmpeg(args: string[]): Promise<void> {
  await encodes.run(() => exec("ffmpeg", ["-hide_banner", "-loglevel",
    "error", "-y", ...args], { maxBuffer: BUF }));
}

export interface Probed {
  width: number; height: number; seconds: number; fps: number;
}

/** Size, length and frame rate of a picture or film file. */
export async function probe(file: string): Promise<Probed> {
  const r = await exec("ffprobe", ["-v", "error", "-select_streams",
    "v:0", "-show_entries", "stream=width,height,r_frame_rate:"
    + "format=duration", "-of", "json", resolve(file)], { maxBuffer: BUF });
  const j = JSON.parse(String(r.stdout)) as {
    streams: { width: number; height: number; r_frame_rate: string }[];
    format: { duration?: string } };
  const s = j.streams[0];
  if (!s) throw new Error(`no picture in ${file}`);
  const [n, d] = s.r_frame_rate.split("/").map(Number) as [number, number];
  return { width: s.width, height: s.height,
    seconds: Number(j.format.duration ?? 0), fps: d ? n / d : n };
}

/** `n` grey frames of w x h, spread over the file (or from `at`). */
export async function grayFrames(file: string, w: number, h: number,
  n: number, o: { at?: number; seconds?: number } = {}): Promise<Buffer[]> {
  const span = o.seconds ?? (await probe(file)).seconds;
  const rate = n <= 1 ? 1 : n / Math.max(0.1, span);
  const args = [...(o.at ? ["-ss", String(o.at)] : []), "-i", file,
    "-vf", `${n <= 1 ? "" : `fps=${rate},`}scale=${w}:${h},format=gray`,
    "-frames:v",
    String(n), "-f", "rawvideo", "-"];
  const r = await exec("ffmpeg", ["-hide_banner", "-loglevel", "error",
    ...args], { encoding: "buffer", maxBuffer: BUF });
  const buf = r.stdout as Buffer;
  const out: Buffer[] = [];
  for (let i = 0; i + w * h <= buf.length; i += w * h) {
    out.push(buf.subarray(i, i + w * h));
  }
  return out;
}
