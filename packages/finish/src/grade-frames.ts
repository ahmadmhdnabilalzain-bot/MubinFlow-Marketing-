// Shared by the grade, stabilise and denoise steps: runs ffmpeg and
// ffprobe, and decodes a clip to a few small raw frames so every
// figure is computed here from pixels, never taken on trust. Facts
// read 2026-12-10: ffmpeg-filters docs (lut3d, hqdn3d, vidstabdetect,
// vidstabtransform) and the ffmpeg-formats rawvideo output.
import { execFile } from "node:child_process";
import { resolve } from "node:path";
import { promisify } from "node:util";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);
const BIG = { maxBuffer: 1 << 29 };

/** A step that could not be done, and why, in plain words. */
export type Refusal = { ok: false; why: string };

export type Raw = { w: number; h: number; frames: Buffer[] };

/** Runs ffmpeg; returns null when it worked, else its last words. */
export async function ff(args: string[]): Promise<string | null> {
  try {
    const all = ["-v", "error", "-y", ...args];
    await exec("ffmpeg", all, { ...BIG, ...ffLimit("ffmpeg", all) });
    return null;
  } catch (e) {
    const text = String((e as { stderr?: unknown }).stderr ?? e);
    return text.trim().split("\n").slice(-2).join(" ").slice(0, 300);
  }
}

/** True when this ffmpeg build has the named filter. */
export async function hasFilter(name: string): Promise<boolean> {
  try {
    const r = await exec("ffmpeg", ["-hide_banner", "-filters"],
      { ...BIG, ...ffLimit("ffmpeg") });
    return new RegExp(`\\s${name}\\s`).test(String(r.stdout));
  } catch {
    return false;
  }
}

/** Width and height of the first video stream, or null. */
export async function sizeOf(file: string):
  Promise<{ w: number; h: number } | null> {
  try {
    const r = await exec("ffprobe", ["-v", "error", "-select_streams",
      "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0",
      resolve(file)], { ...BIG, ...ffLimit("ffprobe") });
    const [w, h] = String(r.stdout).trim().split(",").map(Number);
    return w && h ? { w, h } : null;
  } catch {
    return null;
  }
}

const even = (n: number) => Math.max(2, Math.round(n / 2) * 2);

/** Up to `max` frames of a clip, scaled to `width` (never up), as raw
 * gray or rgb24 bytes. Null when the file cannot be read. */
export async function rawFrames(file: string, fmt: "gray" | "rgb24",
  width: number, max: number): Promise<Raw | null> {
  const src = await sizeOf(file);
  if (!src) return null;
  const w = even(Math.min(width, src.w));
  const h = even(src.h * w / src.w);
  try {
    const args = ["-v", "error", "-i", file, "-vf",
      `scale=${w}:${h}:flags=bicubic,format=${fmt}`, "-frames:v",
      String(max), "-f", "rawvideo", "-pix_fmt", fmt, "-"];
    const r = await exec("ffmpeg", args, { encoding: "buffer",
      maxBuffer: 1 << 30, ...ffLimit("ffmpeg", args) });
    const all = r.stdout as Buffer;
    const size = w * h * (fmt === "gray" ? 1 : 3);
    const frames: Buffer[] = [];
    for (let at = 0; at + size <= all.length; at += size) {
      frames.push(all.subarray(at, at + size));
    }
    return frames.length ? { w, h, frames } : null;
  } catch {
    return null;
  }
}

/** The H.264 settings every step writes with: near-lossless, so what
 * is measured after is what the step did and not the encoder. */
export const ENCODE = ["-c:v", "libx264", "-crf", "12", "-preset",
  "medium", "-pix_fmt", "yuv420p", "-map", "0:v:0", "-map", "0:a?",
  "-c:a", "copy"];
