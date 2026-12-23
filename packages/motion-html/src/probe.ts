import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

export type Probe = {
  duration: number;
  frames: number;
  width: number;
  height: number;
};

/** Read the facts of a rendered file with ffprobe, counting frames
 * rather than trusting the header. */
export function probe(file: string): Probe {
  const out = execFileSync(
    "ffprobe",
    ["-v", "error", "-count_frames", "-select_streams", "v:0",
     "-show_entries", "stream=nb_read_frames,width,height:format=duration",
     "-of", "json", file],
    { encoding: "utf8", ...ffLimit("ffprobe") },
  );
  const j = JSON.parse(out) as {
    streams: { nb_read_frames: string; width: number; height: number }[];
    format: { duration: string };
  };
  const s = j.streams[0]!;
  return {
    duration: Number(j.format.duration),
    frames: Number(s.nb_read_frames),
    width: s.width,
    height: s.height,
  };
}

/** Pull one frame at `at` seconds out as a raw grey sample (64 by 64
 * unless sized), so
 * tests can compare frames without an image library. */
export function sample(file: string, at: number, w = 64, h = 64): Buffer {
  return execFileSync(
    "ffmpeg",
    ["-v", "error", "-ss", String(at), "-i", file, "-frames:v", "1",
     "-vf", `scale=${w}:${h},format=gray`, "-f", "rawvideo", "-"],
    { maxBuffer: 1 << 20, ...ffLimit("ffmpeg", ["-i", file]) },
  );
}

export function saveFrame(
  file: string,
  at: number,
  dir: string,
  name: string,
) {
  mkdirSync(dir, { recursive: true });
  const to = join(dir, name);
  const args = ["-v", "error", "-y", "-ss", String(at), "-i", file,
    "-frames:v", "1", to];
  execFileSync("ffmpeg", args, ffLimit("ffmpeg", args));
  return to;
}

/** Mean absolute difference between two samples, 0 to 255. */
export function diff(a: Buffer, b: Buffer): number {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s / a.length;
}
