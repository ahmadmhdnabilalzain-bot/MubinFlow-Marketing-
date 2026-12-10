// A small film made with ffmpeg for the tests: no stored media.
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

export type Films = { dir: string; a: string; reversed: string;
  red: string; wide: string };

const make = (out: string, input: string, extra: string[] = []) =>
  execFileSync("ffmpeg", ["-v", "error", "-y", "-f", "lavfi", "-i", input,
    ...extra, "-pix_fmt", "yuv420p", "-c:v", "libx264", out]);

export function makeFilms(): Films {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "scroll-kit-"));
  const f = (n: string) => path.join(dir, n);
  make(f("a.mp4"), "testsrc=duration=2:size=160x90:rate=25");
  execFileSync("ffmpeg", ["-v", "error", "-y", "-i", f("a.mp4"), "-vf",
    "reverse", "-c:v", "libx264", "-pix_fmt", "yuv420p", f("r.mp4")]);
  make(f("red.mp4"), "color=c=red:duration=2:size=160x90:rate=25");
  make(f("wide.mp4"), "testsrc=duration=2:size=320x90:rate=25");
  return { dir, a: f("a.mp4"), reversed: f("r.mp4"), red: f("red.mp4"),
    wide: f("wide.mp4") };
}
