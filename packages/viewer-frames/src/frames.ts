// 4ox-allowed: cuts a still; the viewer refuses a film (viewer.ts).
// Sampling: the frames of the first two seconds (0, 1 and 2 seconds
// where the film is that long), the first and the last, and an even
// spread between, a bounded number, cut from the file with FFmpeg. A
// still picture is one frame.
import { execFile } from "node:child_process";
import {
  existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
export const MAX_FRAMES = 16;

export type Role = "first" | "early" | "last" | "sample" | "still";
export type Cut = { atMs: number; role: Role; path: string;
  bytes: Uint8Array };

/** The first two seconds, and a little over for the frame cut just
 * before the second second ends. */
export const EARLY_MS = 2000;
const NEAR_MS = 150;

/** Times to sample. Always 0, and 1 and 2 seconds where the film is
 * that long, and the last frame; the rest an even spread, so that the
 * number is `max` (2 to 16) unless the first two seconds need more. */
export function sampleTimes(durationMs: number, max: number): number[] {
  const cap = Math.min(Math.max(2, Math.floor(max)), MAX_FRAMES);
  const last = Math.max(0, durationMs - 120);
  const fixed = [0, 1000, 2000].filter((t) => t === 0 || t <= last);
  const must = [...fixed.filter((t) => last - t > NEAR_MS), last]
    .filter((t, i, all) => all.indexOf(t) === i);
  const n = Math.min(Math.max(cap, must.length), Math.max(2,
    Math.floor(durationMs / 500) + 2, must.length));
  const out = new Set(must);
  const spread = Array.from({ length: n }, (_, i) =>
    Math.round(i * last / (n - 1)));
  for (const t of spread) {
    if (out.size >= n) break;
    if ([...out].every((u) => Math.abs(u - t) > NEAR_MS)) out.add(t);
  }
  const all = [...out].sort((a, b) => a - b);
  return all.length < 2 ? [all[0] ?? 0, all[0] ?? 0] : all;
}

/** The roles of a set of times: the first, the last, the others of
 * the first two seconds `early`, the rest the spread. */
export function roleOf(i: number, times: number[]): Role {
  if (i === 0) return "first";
  if (i === times.length - 1) return "last";
  return times[i]! <= EARLY_MS + NEAR_MS ? "early" : "sample";
}

/** The frames, counted from 1, that are of the first two seconds. */
export function earlyFrames(cuts: readonly Cut[]): number[] {
  return cuts.flatMap((k, i) => k.atMs <= EARLY_MS + NEAR_MS
    ? [i + 1] : []);
}

/** Whether the bytes are a still picture: PNG, JPEG or WebP. */
export function isStill(b: Uint8Array): boolean {
  const at = (i: number, ...v: number[]) => v.every((x, k) => b[i + k] === x);
  return at(0, 0x89, 0x50, 0x4e, 0x47) || at(0, 0xff, 0xd8, 0xff)
    || (at(0, 0x52, 0x49, 0x46, 0x46) && at(8, 0x57, 0x45, 0x42, 0x50));
}

/** The length in milliseconds, or null when it cannot be read. */
export async function durationMs(bin: string, file: string):
Promise<number | null> {
  try {
    const { stdout } = await run(bin, ["-v", "error", "-show_entries",
      "format=duration", "-of", "default=nw=1:nk=1", file]);
    const s = Number(String(stdout).trim());
    return Number.isFinite(s) && s > 0 ? Math.round(s * 1000) : null;
  } catch { return null; }
}

/** Cuts the frames of `bytes` into a new folder. Null if unreadable. */
export async function cutFrames(bytes: Uint8Array, max: number,
  bins: { ffmpeg: string; ffprobe: string }): Promise<Cut[] | null> {
  const dir = mkdtempSync(path.join(tmpdir(), "viewer-"));
  const src = path.join(dir, "source");
  let made: Cut[] | null = null;
  try {
    writeFileSync(src, bytes);
    made = await cutInto(dir, src, bytes, max, bins);
  } finally {
    if (!made) rmSync(dir, { recursive: true, force: true });
  }
  return made;
}
/** Removes the folders these files were made in, with the client's
 * pictures in them, once they have been shown. */
export function dropFiles(files: readonly { path: string }[]): void {
  for (const dir of new Set(files.map((f) => path.dirname(f.path)))) {
    rmSync(dir, { recursive: true, force: true });
  }
}
async function cutInto(dir: string, src: string, bytes: Uint8Array,
  max: number, bins: { ffmpeg: string; ffprobe: string }):
  Promise<Cut[] | null> {
  if (isStill(bytes)) return cutStill(dir, src, bins.ffmpeg);
  const len = await durationMs(bins.ffprobe, src);
  if (len === null) return null;
  const times = sampleTimes(len, max);
  const cuts: Cut[] = [];
  for (const [i, t] of times.entries()) {
    const out = path.join(dir, `f${i}.jpg`);
    try {
      await run(bins.ffmpeg, ["-v", "error", "-y", "-ss", String(t / 1000),
        "-i", src, "-frames:v", "1", "-vf", "scale='min(768,iw)':-2",
        "-q:v", "3", out]);
    } catch { continue; }
    if (!existsSync(out)) continue;
    cuts.push({ atMs: t, path: out, bytes: readFileSync(out),
      role: roleOf(i, times) });
  }
  return cuts.length >= 2 ? cuts : null;
}

/** The one frame of a still picture, at the size the others have. */
async function cutStill(dir: string, src: string, ffmpeg: string):
Promise<Cut[] | null> {
  const out = path.join(dir, "still.jpg");
  try {
    await run(ffmpeg, ["-v", "error", "-y", "-i", src, "-frames:v", "1",
      "-vf", "scale='min(768,iw)':-2", "-q:v", "3", out]);
  } catch { return null; }
  if (!existsSync(out)) return null;
  return [{ atMs: 0, path: out, bytes: readFileSync(out), role: "still" }];
}

/** Writes bytes to a new file in a new folder; returns its path. */
export function tmpWrite(bytes: Uint8Array, name: string): string {
  const p = path.join(mkdtempSync(path.join(tmpdir(), "viewer-ref-")), name);
  writeFileSync(p, bytes);
  return p;
}

export type Ref = { label: string; path: string };

/** What `show_frames` answers: the frames in order, then references. */
export function frameReply(cuts: Cut[], refs: Ref[]) {
  const lines = cuts.map((k, i) => k.role === "still"
    ? `frame ${i + 1} (the picture itself)`
    : `frame ${i + 1} (${k.role}) at ${k.atMs} ms`);
  if (refs.length) lines.push(`then ${refs.map((r) => r.label)
    .join(", ")}: not part of the file`);
  return { text: lines.join("\n"), images: [...cuts.map((k) => k.path),
    ...refs.map((r) => r.path)].map((p) => ({ path: p,
    mediaType: "image/jpeg" })) };
}
