// Watch one video: shots, frames, loudness, sharpness and motion.
import { mkdirSync } from "node:fs";
import path from "node:path";
import { frameAt, grey, run } from "./ff";
import { ahash, laplacianVariance, motion, sharpness } from "./pixels";
import type { ShotSpan } from "./types";

export const SCENE_THRESHOLD = 0.3;

/** Shot starts in seconds, found by ffmpeg's scene filter. */
export async function shotSpans(file: string, durationS: number,
  threshold = SCENE_THRESHOLD): Promise<ShotSpan[]> {
  const { err } = await run("ffmpeg", ["-v", "info", "-i", file, "-vf",
    `select='gt(scene,${threshold})',showinfo`, "-an", "-f", "null", "-"]);
  const cuts = [...err.matchAll(/pts_time:([\d.]+)/g)]
    .map((m) => Number(m[1])).filter((t) => t > 0.3 && t < durationS - 0.3);
  const starts = [0, ...cuts];
  return starts.map((s, i) => ({ index: i, startS: s,
    endS: starts[i + 1] ?? durationS }));
}

export interface Loudness { lufs: number | null; peakDb: number | null }

/** Integrated loudness and true peak (ebur128). */
export async function loudness(file: string): Promise<Loudness> {
  const { err } = await run("ffmpeg", ["-v", "info", "-nostats", "-i", file,
    "-vn", "-af", "ebur128=peak=true", "-f", "null", "-"]);
  const tail = err.slice(err.lastIndexOf("Summary:"));
  const i = /I:\s+(-?[\d.]+)\s+LUFS/.exec(tail);
  const p = /Peak:\s+(-?[\d.]+)\s+dBFS/.exec(tail);
  return { lufs: i ? Number(i[1]) : null, peakDb: p ? Number(p[1]) : null };
}

export interface Frames { shot: string[]; hook: string[]; hashes: string[] }

/** One frame per shot, and frames at 0, 1 and 2 s (the hook). */
export async function stills(file: string, shots: ShotSpan[],
  durationS: number, dir: string): Promise<Frames> {
  mkdirSync(dir, { recursive: true });
  const shot: string[] = [];
  const hook: string[] = [];
  const last = Math.max(0, durationS - 0.1);
  for (const s of shots) {
    const dest = path.join(dir, `shot-${s.index}.png`);
    const t = Math.min(last, s.startS + Math.min(0.3, (s.endS - s.startS) / 2));
    await frameAt(file, t, dest);
    shot.push(dest);
  }
  for (const t of [0, 1, 2]) {
    const dest = path.join(dir, `hook-${t}.png`);
    await frameAt(file, Math.min(last, t), dest);
    hook.push(dest);
  }
  const hashes: string[] = [];
  for (const s of shots) {
    const [g] = await grey(file, `select='gte(t,${s.startS + 0.1})'`, 8, 8, 1);
    if (g) hashes.push(ahash(g));
  }
  return { shot, hook, hashes };
}

export interface Look { sharpness: number; motion: number;
  hookChanged: boolean }

/** Sharpness (mean over samples), motion, and picture change by 2 s. */
export async function look(file: string, shots: ShotSpan[]):
Promise<Look> {
  const big = await grey(file, "fps=2", 160, 90);
  const v = big.length
    ? big.reduce((a, f) => a + laplacianVariance(f, 160, 90), 0) / big.length
    : 0;
  const small = await grey(file, "fps=8", 64, 36);
  const early = small.slice(0, 17);
  const first = early[0];
  const diff = first ? Math.max(0, ...early.map((f) => motion([first, f])))
    : 0;
  const cutEarly = shots.some((s) => s.index > 0 && s.startS <= 2);
  return { sharpness: sharpness(v), motion: motion(small),
    hookChanged: cutEarly || diff > 0.25 };
}
