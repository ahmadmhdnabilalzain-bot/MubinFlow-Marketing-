import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const dir = fs.mkdtempSync(path.join(os.tmpdir(), "dp-"));
let n = 0;

/** Makes a small file with ffmpeg; returns its path. */
export function make(ext: string, args: string[]): string {
  const f = path.join(dir, `f${n++}.${ext}`);
  execFileSync("ffmpeg", ["-v", "error", "-y", ...args, f]);
  return f;
}

export const video = (size: string, rate: number, secs: number) =>
  ["-f", "lavfi", "-i", `testsrc2=size=${size}:rate=${rate}:`
    + `duration=${secs}`];
export const tone = (secs: number, hz = 48000) =>
  ["-f", "lavfi", "-i", `sine=frequency=440:sample_rate=${hz}:`
    + `duration=${secs}`];
export const H264 = ["-c:v", "libx264", "-pix_fmt", "yuv420p"];
export const AAC = ["-c:a", "aac", "-b:a", "128k", "-ac", "2"];

export function text(name: string, body: Buffer | string): string {
  const f = path.join(dir, name);
  fs.writeFileSync(f, body);
  return f;
}
