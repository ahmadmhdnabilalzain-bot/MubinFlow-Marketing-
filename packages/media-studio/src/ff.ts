// FFmpeg and ffprobe, run as programs. Nothing here judges: each
// function returns what the tool measured, or null where there was
// nothing to measure.
import { execFile, spawn } from "node:child_process";
import { promisify } from "node:util";
import { ffLimit } from "../../../tools/lib/ff-limit.mjs";

const exec = promisify(execFile);
const BIG = { maxBuffer: 1 << 28 };

/** Runs a program; stdout and stderr come back as text. */
export async function ff(cmd: string, args: string[]) {
  const r = await exec(cmd, args, { ...BIG, ...ffLimit(cmd, args) });
  return { out: String(r.stdout), err: String(r.stderr) };
}

/** What ffprobe says of a file: format and streams. */
export type Probed = {
  format: { format_name?: string; duration?: string; bit_rate?: string };
  streams: Record<string, string | number | undefined>[];
};

/** Reads a file's format and streams. */
export async function probeFile(file: string): Promise<Probed> {
  const r = await ff("ffprobe", ["-v", "error", "-show_format",
    "-show_streams", "-of", "json", file]);
  const j = JSON.parse(r.out) as Partial<Probed>;
  return { format: j.format ?? {}, streams: j.streams ?? [] };
}

/** The first stream of a kind, if any. */
export const streamOf = (p: Probed, kind: "video" | "audio") =>
  p.streams.find((s) => s.codec_type === kind);

/** A fraction such as "30000/1001" as a number. */
export function ratio(v: string | number | undefined): number {
  const [a, b] = String(v ?? "0").split("/").map(Number);
  return b ? (a ?? 0) / b : (a ?? 0);
}

/** Loudness as FFmpeg's EBU R128 filter reports it. */
export type Ebu = { integrated: number; truePeak: number; range: number };

const num = (t: string, re: RegExp) => Number(re.exec(t)?.[1]);

/** Integrated loudness, true peak and range of the audio. `pan` may
 * narrow the audio first (a mono sum). */
export async function ebu(file: string, pan?: string): Promise<Ebu | null> {
  const af = [...(pan ? [pan] : []), "ebur128=peak=true"].join(",");
  const r = await ff("ffmpeg", ["-hide_banner", "-nostats", "-i", file,
    "-vn", "-af", af, "-f", "null", "-"]);
  const t = r.err.slice(r.err.lastIndexOf("Summary:"));
  const v = { integrated: num(t, /I:\s+(-?[\d.]+) LUFS/),
    range: num(t, /LRA:\s+(-?[\d.]+) LU/),
    truePeak: num(t, /Peak:\s+(-?[\d.]+) dBFS/) };
  return Object.values(v).every(Number.isFinite) ? v : null;
}

/** Gray thumbnails of every frame, in one pass. */
export function thumbs(file: string, w: number, h: number):
Promise<Uint8Array[]> {
  return new Promise((resolve, reject) => {
    const args = ["-v", "error", "-i", file, "-an", "-vf",
      `scale=${w}:${h}:flags=area,format=gray`, "-f", "rawvideo", "-"];
    const p = spawn("ffmpeg", args, ffLimit("ffmpeg", args));
    const chunks: Buffer[] = [];
    p.stdout.on("data", (c: Buffer) => chunks.push(c));
    p.stderr.resume(); // unread warnings would stall the program
    p.on("error", reject);
    p.on("close", (code) => {
      if (code !== 0) return reject(new Error("ffmpeg could not scan"));
      const all = Buffer.concat(chunks);
      const n = Math.floor(all.length / (w * h));
      resolve(Array.from({ length: n }, (_, i) =>
        new Uint8Array(all.subarray(i * w * h, (i + 1) * w * h))));
    });
  });
}

/** One frame of a file at a time, as PNG bytes. */
export async function frameAt(file: string, seconds: number):
Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const args = ["-v", "error", "-ss", String(seconds), "-i", file,
      "-frames:v", "1", "-f", "image2pipe", "-c:v", "png", "-"];
    const p = spawn("ffmpeg", args, ffLimit("ffmpeg", args));
    const chunks: Buffer[] = [];
    p.stdout.on("data", (c: Buffer) => chunks.push(c));
    p.stderr.resume(); // unread warnings would stall the program
    p.on("error", reject);
    p.on("close", (code) => {
      const b = Buffer.concat(chunks);
      return code === 0 && b.length > 0 ? resolve(b)
        : reject(new Error("ffmpeg could not read a frame"));
    });
  });
}

/** A contact sheet (JPEG) of image files, in a grid. */
export async function sheet(files: string[], out: string, cell = 480) {
  const cols = files.length > 4 ? 3 : 2;
  const rows = Math.ceil(files.length / cols);
  const ins = files.flatMap((f) => ["-i", f]);
  const g = files.map((_, i) => `[${i}:v]`).join("") + `concat=n=`
    + `${files.length}:v=1:a=0,scale=${cell}:-2,tile=`
    + `${Math.min(cols, files.length)}x${rows}:padding=4:color=black`;
  await ff("ffmpeg", ["-v", "error", "-y", ...ins, "-filter_complex", g,
    "-frames:v", "1", "-q:v", "3", out]);
}
