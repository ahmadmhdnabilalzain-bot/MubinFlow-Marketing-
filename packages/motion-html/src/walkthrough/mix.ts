// Timed click and whoosh cues from our own sound library, mixed onto
// the silent render with ffmpeg. Foley only: no music is generated.
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync } from "node:fs";
import { join } from "node:path";
import type { SoundCue } from "./spec";
import { ffLimit } from "../../../../tools/lib/ff-limit.mjs";

const KINDS = {
  click: { dir: "ui", prefix: "ui-click-", gain: 1 },
  whoosh: { dir: "whoosh", prefix: "whoosh-swipe-", gain: 0.9 },
  impact: { dir: "impact", prefix: "impact-boom-", gain: 0.8 },
} as const;

export type Placed = { at: number; file: string; gain: number };

/** One file of the library for each cue; the same kind takes the next
 * file each time, so repeated clicks are not one sample. */
export function placeCues(dir: string, cues: SoundCue[]): Placed[] {
  const used = new Map<string, number>();
  return cues.map((c) => {
    const k = KINDS[c.cue];
    const folder = join(dir, k.dir);
    if (!existsSync(folder)) {
      throw new Error(`no sound folder ${folder}; run `
        + "`node tools/sound-library.mjs build` first");
    }
    const files = readdirSync(folder).filter((f) =>
      f.startsWith(k.prefix) && f.endsWith(".wav")).sort();
    if (files.length === 0) throw new Error(`no ${c.cue} sound in ${folder}`);
    const n = used.get(c.cue) ?? 0;
    used.set(c.cue, n + 1);
    return { at: c.at, file: join(folder, files[n % files.length]!),
      gain: k.gain };
  });
}

/** The ffmpeg arguments that lay the cues on the video at their times. */
export function mixArgs(video: string, placed: Placed[], duration: number,
  out: string): string[] {
  const inputs = placed.flatMap((p) => ["-i", p.file]);
  const legs = placed.map((p, i) => {
    const ms = Math.round(p.at * 1000);
    return `[${i + 1}:a]adelay=${ms}|${ms},volume=${p.gain}[a${i}]`;
  });
  const join_ = placed.map((_, i) => `[a${i}]`).join("");
  const mix = `${join_}amix=inputs=${placed.length}:normalize=0:` +
    `duration=longest,apad,atrim=0:${duration},aresample=48000[mix]`;
  return ["-v", "error", "-y", "-i", video, ...inputs,
    "-filter_complex", [...legs, mix].join(";"),
    "-map", "0:v", "-map", "[mix]", "-c:v", "copy", "-c:a", "aac",
    "-b:a", "192k", "-t", String(duration), out];
}

export function mixCues(video: string, dir: string, cues: SoundCue[],
  duration: number, out: string): Placed[] {
  const placed = placeCues(dir, cues);
  const args = mixArgs(video, placed, duration, out);
  execFileSync("ffmpeg", args, ffLimit("ffmpeg", args));
  return placed;
}
