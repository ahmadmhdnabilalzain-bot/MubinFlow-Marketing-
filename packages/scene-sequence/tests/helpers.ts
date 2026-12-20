// Test helpers: a stand-in frame source that returns real PNG or JPEG
// bytes (a flat colour per shot that drifts with time), so the whole
// ffmpeg path runs without a browser.
import { execFileSync } from "node:child_process";
import { deflateSync } from "node:zlib";
import type { FrameSource } from "../src/index";

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b: Buffer) => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 255]! ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Buffer) => {
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const body = Buffer.concat([Buffer.from(type), data]);
  const sum = Buffer.alloc(4); sum.writeUInt32BE(crc(body));
  return Buffer.concat([len, body, sum]);
};

export function flatPng(w: number, h: number, rgb: number[]): Buffer {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4);
  head[8] = 8; head[9] = 2;
  const row = Buffer.alloc(1 + w * 3);
  for (let x = 0; x < w; x++)
    rgb.forEach((v, i) => { row[1 + x * 3 + i] = v; });
  const raw = Buffer.concat(Array.from({ length: h }, () => row));
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head), chunk("IDAT", deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0))]);
}

export const COLOURS = [[200, 40, 40], [40, 160, 70], [40, 70, 200]];

// The shot is found by its look id ("look-0", "look-1", ...).
export const fake: FrameSource = async (shot, set, t, w, h, mime) => {
  const n = Number(shot.look.split("-")[1] ?? 0);
  const c = COLOURS[n % 3]!.map((v) =>
    Math.min(255, Math.round(v + (Number(set["lift"] ?? 0) * 40) + t * 4)));
  const png = flatPng(w, h, c);
  if (mime === "image/png") return png;
  return execFileSync("ffmpeg", ["-loglevel", "error", "-i", "pipe:0",
    "-frames:v", "1", "-f", "image2", "-c:v", "mjpeg", "pipe:1"],
  { input: png, maxBuffer: 1 << 28 });
};

export function probe(file: string): { frames: number; seconds: number;
  w: number; h: number; codec: string; fps: number } {
  const o = JSON.parse(execFileSync("ffprobe", ["-v", "error",
    "-count_frames", "-select_streams", "v:0", "-show_entries",
    "stream=codec_name,width,height,nb_read_frames,r_frame_rate:" +
    "format=duration", "-of", "json", file]).toString());
  const s = o.streams[0];
  const [a, b] = String(s.r_frame_rate).split("/").map(Number);
  return { frames: Number(s.nb_read_frames), w: s.width, h: s.height,
    seconds: Number(o.format.duration), codec: s.codec_name,
    fps: a! / (b || 1) };
}

// The average colour of frame n of a file, as [r, g, b].
export function colourAt(file: string, n: number): number[] {
  const b = execFileSync("ffmpeg", ["-loglevel", "error", "-i", file,
    "-vf", `select=eq(n\\,${n}),scale=1:1`, "-frames:v", "1", "-f",
    "rawvideo", "-pix_fmt", "rgb24", "pipe:1"]);
  return [b[0]!, b[1]!, b[2]!];
}
