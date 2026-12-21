// ffprobe and a hash, for the live runs.
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";

export function probe(file: string) {
  const o = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_read_frames,r_frame_rate:" +
    "format=duration", "-of", "json", file]).toString());
  const s = o.streams[0];
  return { codec: s.codec_name, size: `${s.width}x${s.height}`,
    fps: s.r_frame_rate, frames: Number(s.nb_read_frames),
    seconds: Number(Number(o.format.duration).toFixed(3)) };
}

export const sha = (f: string): string =>
  createHash("sha256").update(readFileSync(f)).digest("hex");
