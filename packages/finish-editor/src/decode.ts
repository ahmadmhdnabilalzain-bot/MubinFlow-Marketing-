// A picture file as a raster: ffprobe reads the size, ffmpeg the pixels.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  marketingFromRgba8, type MarketingRaster,
} from "@payroll/marketing-image-effects";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);

/** The picture at a path, at most `edge` pixels on its long side. */
export async function readPicture(file: string, edge = 4096):
  Promise<MarketingRaster> {
  const p = await exec("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", file],
  ffLimit("ffprobe"));
  const [w, h] = p.stdout.trim().split("x").map(Number) as [number, number];
  if (!(w > 0 && h > 0)) throw new Error("finish-editor: not a picture");
  const k = Math.min(1, edge / Math.max(w, h));
  const tw = Math.max(1, Math.round(w * k));
  const th = Math.max(1, Math.round(h * k));
  const args = ["-v", "error", "-i", file, "-vf",
    `scale=${tw}:${th}:flags=lanczos,format=rgba`, "-frames:v", "1", "-f",
    "rawvideo", "-pix_fmt", "rgba", "-"];
  const r = await exec("ffmpeg", args, { encoding: "buffer",
    maxBuffer: 1 << 29, ...ffLimit("ffmpeg", args) });
  return marketingFromRgba8(tw, th, r.stdout as Buffer);
}
