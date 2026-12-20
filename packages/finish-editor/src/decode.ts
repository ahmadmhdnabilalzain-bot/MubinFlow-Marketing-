// A picture file as a raster: ffprobe reads the size, ffmpeg the pixels.
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  marketingFromRgba8, type MarketingRaster,
} from "@payroll/marketing-image-effects";

const exec = promisify(execFile);

/** The picture at a path, at most `edge` pixels on its long side. */
export async function readPicture(file: string, edge = 4096):
  Promise<MarketingRaster> {
  const p = await exec("ffprobe", ["-v", "error", "-select_streams", "v:0",
    "-show_entries", "stream=width,height", "-of", "csv=p=0:s=x", file]);
  const [w, h] = p.stdout.trim().split("x").map(Number) as [number, number];
  if (!(w > 0 && h > 0)) throw new Error("finish-editor: not a picture");
  const k = Math.min(1, edge / Math.max(w, h));
  const tw = Math.max(1, Math.round(w * k));
  const th = Math.max(1, Math.round(h * k));
  const r = await exec("ffmpeg", ["-v", "error", "-i", file, "-vf",
    `scale=${tw}:${th}:flags=lanczos,format=rgba`, "-frames:v", "1", "-f",
    "rawvideo", "-pix_fmt", "rgba", "-"],
  { encoding: "buffer", maxBuffer: 1 << 29 });
  return marketingFromRgba8(tw, th, r.stdout as Buffer);
}
