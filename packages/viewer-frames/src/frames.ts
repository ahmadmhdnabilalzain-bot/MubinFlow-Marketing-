// Sampling: evenly spaced frames, plus the first and the last, a
// bounded number, cut from the file with FFmpeg.
import { execFile } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";

const run = promisify(execFile);
export const MAX_FRAMES = 16;

export type Cut = { atMs: number; role: "first" | "last" | "sample";
  path: string; bytes: Uint8Array };

/** Times to sample: first, last and an even spread between. */
export function sampleTimes(durationMs: number, max: number): number[] {
  const cap = Math.min(Math.max(2, Math.floor(max)), MAX_FRAMES);
  const n = Math.min(cap, Math.max(2, Math.floor(durationMs / 500) + 2));
  const last = Math.max(0, durationMs - 120);
  return Array.from({ length: n }, (_, i) =>
    Math.round(i * last / (n - 1)));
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
  writeFileSync(src, bytes);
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
      role: i === 0 ? "first" : i === times.length - 1 ? "last"
        : "sample" });
  }
  return cuts.length >= 2 ? cuts : null;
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
  const lines = cuts.map((k, i) => `frame ${i + 1} (${k.role}) at ${
    k.atMs} ms`);
  if (refs.length) lines.push(`then ${refs.map((r) => r.label)
    .join(", ")}: not part of the file`);
  return { text: lines.join("\n"), images: [...cuts.map((k) => k.path),
    ...refs.map((r) => r.path)].map((p) => ({ path: p,
    mediaType: "image/jpeg" })) };
}
