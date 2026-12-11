// Small ffmpeg and ffprobe helpers. Everything reads local files.
import { execFile } from "node:child_process";

export function run(cmd: string, args: string[]):
Promise<{ out: Buffer; err: string }> {
  return new Promise((resolve, reject) => {
    execFile(cmd, args, { encoding: "buffer", maxBuffer: 256 << 20 },
      (e, out, err) => {
        if (e) {
          reject(new Error(`${cmd} failed: ${err.toString().slice(-300)}`));
        } else resolve({ out, err: err.toString() });
      });
  });
}

export interface Probe {
  width: number; height: number; durationS: number | null;
  hasAudio: boolean; isVideo: boolean;
}

export async function probe(file: string): Promise<Probe> {
  const { out } = await run("ffprobe", ["-v", "error", "-show_streams",
    "-show_format", "-of", "json", file]);
  const j = JSON.parse(out.toString()) as { streams: {
    codec_type: string; width?: number; height?: number;
    nb_frames?: string; duration?: string }[];
    format: { duration?: string } };
  const v = j.streams.find((s) => s.codec_type === "video");
  const frames = Number(v?.nb_frames ?? 0);
  const d = Number(j.format.duration ?? v?.duration ?? 0);
  const isVideo = d > 0.2 && frames !== 1;
  return { width: v?.width ?? 0, height: v?.height ?? 0,
    durationS: isVideo ? d : null,
    hasAudio: j.streams.some((s) => s.codec_type === "audio"), isVideo };
}

/** One frame at `t` seconds, written as a PNG. */
export async function frameAt(file: string, t: number, dest: string):
Promise<void> {
  await run("ffmpeg", ["-v", "error", "-y", "-ss", t.toFixed(3), "-i",
    file, "-frames:v", "1", dest]);
}

/** Raw 8-bit grey pixels of the frame(s) selected by `vf`. */
export async function grey(file: string, vf: string, w: number,
  h: number, limit = 100000): Promise<Uint8Array[]> {
  const { out } = await run("ffmpeg", ["-v", "error", "-i", file, "-vf",
    `${vf},scale=${w}:${h},format=gray`, "-frames:v", String(limit), "-f",
    "rawvideo", "-"]);
  const size = w * h;
  const frames: Uint8Array[] = [];
  for (let o = 0; o + size <= out.length; o += size) {
    frames.push(new Uint8Array(out.subarray(o, o + size)));
  }
  return frames;
}
