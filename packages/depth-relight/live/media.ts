// Node-side picture plumbing for the live run: ffmpeg decodes and
// scales a file to raw numbers, and writes numbers back as a picture.
import { execFileSync } from "node:child_process";
import type { DepthMap, MarketingRaster } from "../src/types";

const ff = (args: string[], input?: Uint8Array): Buffer =>
  execFileSync("ffmpeg", ["-v", "error", ...args],
    { input: input as Buffer | undefined, maxBuffer: 1 << 28 });

/** A file's bytes as an RGBA raster scaled to `w` by `h`. */
export function rasterOf(file: Uint8Array | string, w: number,
  h: number): MarketingRaster {
  const src = typeof file === "string"
    ? ["-i", file] : ["-i", "pipe:0"];
  const raw = ff([...src, "-vf", `scale=${w}:${h}:flags=lanczos`,
    "-pix_fmt", "rgba", "-f", "rawvideo", "pipe:1"],
  typeof file === "string" ? undefined : file);
  const data = new Float32Array(w * h * 4);
  for (let i = 0; i < data.length; i++) data[i] = raw[i]! / 255;
  return { width: w, height: h, data };
}

/** A grey picture's file as a depth map (brightness is the value). */
export function greyOf(file: Uint8Array, w: number, h: number): DepthMap {
  const raw = ff(["-i", "pipe:0", "-vf", `scale=${w}:${h}:flags=lanczos`,
    "-pix_fmt", "gray", "-f", "rawvideo", "pipe:1"], file);
  return { width: w, height: h,
    data: Float32Array.from(raw, (v) => v / 255) };
}

/** A depth map as a grey PNG, for the record. */
export function greyPng(d: DepthMap): Buffer {
  const raw = Buffer.from(d.data.map((v) => Math.round(v * 255)));
  return ff(["-f", "rawvideo", "-pix_fmt", "gray", "-s",
    `${d.width}x${d.height}`, "-i", "pipe:0", "-f", "image2pipe",
    "-vcodec", "png", "pipe:1"], raw);
}

/** A JPEG of a file at a width, as a data uri, for the fal call. */
export function jpegUri(file: string, width: number): string {
  const jpg = ff(["-i", file, "-vf", `scale=${width}:-2`, "-q:v", "3",
    "-f", "image2pipe", "-vcodec", "mjpeg", "pipe:1"]);
  return `data:image/jpeg;base64,${jpg.toString("base64")}`;
}
