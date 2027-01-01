// Clear stills from a screen recording or a film. Candidates are the
// calm, sharp moments that differ from one another; the caller then
// picks one by looking at the sheet, not by the second. Also the small
// image work the filing road needs: size, blankness, covering boxes.
import { execFileSync } from "node:child_process";
import { join } from "node:path";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

/** Large enough that a line of text on an app screen still shows. */
export const STILL_THUMB = { w: 256, h: 160 } as const;
const W = STILL_THUMB.w;
const H = STILL_THUMB.h;
const MOST = 24;
/** A pixel has changed when its grey moved more than this. */
const MOVED = 32;
/** Share of changed pixels under which two thumbnails show the same: a
 * cursor, not a line of text. */
const SAME = 0.0025;

/** The share of pixels that changed. An average would call two white
 * screens with different text the same. */
export function difference(a: Uint8Array, b: Uint8Array): number {
  let moved = 0;
  for (let i = 0; i < a.length; i += 1) {
    if (Math.abs(a[i]! - b[i]!) > MOVED) moved += 1;
  }
  return moved / a.length;
}

/** Spread of grey: a blank screen has none. */
export function spread(a: Uint8Array): number {
  const mean = a.reduce((s, v) => s + v, 0) / a.length;
  return Math.sqrt(a.reduce((s, v) => s + (v - mean) ** 2, 0) / a.length);
}

export type Candidate = { n: number; seconds: number };

/** The moments worth looking at: still (like the next one), not blank,
 * and unlike every moment already taken. */
export function candidates(frames: readonly Uint8Array[]): Candidate[] {
  const taken: Uint8Array[] = [];
  const out: Candidate[] = [];
  for (let i = 0; i < frames.length && out.length < MOST; i += 1) {
    const f = frames[i]!;
    const next = frames[i + 1] ?? frames[i - 1] ?? f;
    if (difference(f, next) > SAME / 2 || spread(f) < 4) continue;
    if (taken.some((t) => difference(t, f) < SAME)) continue;
    taken.push(f);
    out.push({ n: out.length + 1, seconds: i / 2 });
  }
  return out;
}

function ffmpeg(args: string[]): void {
  execFileSync("ffmpeg", ["-y", "-v", "error", ...args], {
    stdio: ["ignore", "ignore", "pipe"], ...ffLimit("ffmpeg", args) });
}

export type Picture = { width: number; height: number; spread: number };

/** Size and blankness of a picture file. */
export function measurePicture(file: string): Picture {
  const ask = ["-v", "error", "-select_streams", "v:0", "-show_entries",
    "stream=width,height", "-of", "csv=p=0", file];
  const probe = execFileSync("ffprobe", ask, { encoding: "utf8",
    ...ffLimit("ffprobe", ask) }).trim().split(",").map(Number);
  const args = ["-v", "error", "-i", file, "-vf",
    `scale=${W}:${H},format=gray`, "-frames:v", "1", "-f", "rawvideo", "-"];
  const grey = execFileSync("ffmpeg", args, { maxBuffer: 1024 * 1024,
    ...ffLimit("ffmpeg", args) });
  return { width: probe[0] ?? 0, height: probe[1] ?? 0,
    spread: spread(grey) };
}

export type Cover = { x: number; y: number; w: number; h: number };

/** A copy of the picture with the boxes painted over. */
export function coverBoxes(file: string, out: string,
  boxes: readonly Cover[]): string {
  const draw = boxes.map((b) => `drawbox=x=${b.x}:y=${b.y}:w=${b.w}:`
    + `h=${b.h}:color=gray:t=fill`).join(",");
  ffmpeg(["-i", file, "-vf", draw || "null", "-frames:v", "1", "-update",
    "1", out]);
  return out;
}
