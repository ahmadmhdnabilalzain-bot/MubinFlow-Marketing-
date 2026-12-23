// A PNG sequence to a video the studio can take as footage.
import { rgbTo709 } from "../../../../tools/lib/rec709.mjs";
import { spawn } from "node:child_process";

export interface EncodeOptions {
  /** Folder holding frame_0001.png ... */
  dir: string;
  out: string;
  fps: number;
  /** "mp4" (H.264, opaque) or "webm" (VP9 with alpha). */
  format?: "mp4" | "webm";
  start?: number;
}

export function encodeArgs(o: EncodeOptions): string[] {
  const input = ["-y", "-framerate", String(o.fps), "-start_number",
    String(o.start ?? 1), "-i", `${o.dir}/frame_%04d.png`];
  if (o.format === "webm") {
    return [...input, "-vf", rgbTo709("yuva420p"), "-c:v", "libvpx-vp9",
      "-pix_fmt", "yuva420p",
      "-b:v", "0", "-crf", "24", o.out];
  }
  return [...input, "-vf", rgbTo709(), "-c:v", "libx264", "-pix_fmt",
    "yuv420p", "-crf", "16",
    "-preset", "slow", "-movflags", "+faststart", o.out];
}

export function encode(o: EncodeOptions): Promise<void> {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", encodeArgs(o), { stdio: "ignore" });
    p.on("error", reject);
    p.on("close", (c) => c === 0 ? resolve()
      : reject(new Error(`ffmpeg exited ${c}`)));
  });
}
