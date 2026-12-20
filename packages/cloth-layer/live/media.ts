// Node-side picture plumbing for the live run: ffmpeg decodes a file
// to raw numbers and turns rendered frames into a PNG or an MP4.
import { execFileSync, spawnSync } from "node:child_process";
import type { MarketingRaster } from "../src/types";

const ff = (args: string[], input?: Uint8Array): Buffer =>
  execFileSync("ffmpeg", ["-v", "error", ...args],
    { input: input as Buffer | undefined, maxBuffer: 1 << 28 });

/** A file as an RGBA raster scaled to `w` by `h`. */
export function rasterOf(file: string, w: number,
  h: number): MarketingRaster {
  const raw = ff(["-i", file, "-vf", `scale=${w}:${h}:flags=lanczos`,
    "-pix_fmt", "rgba", "-f", "rawvideo", "pipe:1"]);
  const data = new Float32Array(w * h * 4);
  for (let i = 0; i < data.length; i++) data[i] = raw[i]! / 255;
  return { width: w, height: h, data };
}

const bytes = (r: MarketingRaster): Buffer =>
  Buffer.from(Uint8Array.from(r.data, (v) =>
    Math.round(Math.min(1, Math.max(0, v)) * 255)));

export function pngOf(r: MarketingRaster): Buffer {
  return ff(["-f", "rawvideo", "-pix_fmt", "rgba", "-s",
    `${r.width}x${r.height}`, "-i", "pipe:0", "-f", "image2pipe",
    "-vcodec", "png", "pipe:1"], bytes(r));
}

/** Frames to an H.264 MP4 at `fps`; the picture is flattened to RGB. */
export function mp4Of(frames: MarketingRaster[], fps: number,
  file: string): void {
  const f = frames[0]!;
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", "-f", "rawvideo",
    "-pix_fmt", "rgba", "-s", `${f.width}x${f.height}`, "-r", `${fps}`,
    "-i", "pipe:0", "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf",
    "18", file], { input: Buffer.concat(frames.map(bytes)),
    maxBuffer: 1 << 28 });
  if (r.status !== 0) throw new Error(String(r.stderr));
}
