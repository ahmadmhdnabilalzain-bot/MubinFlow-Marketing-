// Shared by the tests: real recordings made with the real ffmpeg, and
// a plain PNG for the tests that need no browser.
import { spawnSync } from "node:child_process";
import { crc32, deflateSync } from "node:zlib";
import path from "node:path";

/** A recording of `colours` one after another, `each` seconds each. */
export function recording(dir: string, name: string, colours: string[],
  o: { w?: number; h?: number; each?: number; fps?: number } = {}): string {
  const { w = 270, h = 584, each = 1, fps = 25 } = o;
  const file = path.join(dir, name);
  const ins = colours.flatMap((c) => ["-f", "lavfi", "-i",
    `color=c=${c}:s=${w}x${h}:r=${fps}:d=${each}`]);
  const r = spawnSync("ffmpeg", ["-v", "error", "-y", ...ins,
    "-filter_complex", `concat=n=${colours.length}:v=1:a=0`, "-pix_fmt",
    "yuv420p", file]);
  if (r.status !== 0) throw new Error(String(r.stderr));
  return file;
}

const chunk = (t: string, d: Buffer) => {
  const b = Buffer.concat([Buffer.from(t), d]);
  const n = Buffer.alloc(4); n.writeUInt32BE(d.length);
  const c = Buffer.alloc(4); c.writeUInt32BE(crc32(b));
  return Buffer.concat([n, b, c]);
};

/** A plain PNG of one grey. */
export function png(w: number, h: number, grey: number): Buffer {
  const row = Buffer.alloc(1 + w * 3, grey); row[0] = 0;
  const head = Buffer.alloc(13);
  head.writeUInt32BE(w, 0); head.writeUInt32BE(h, 4);
  head[8] = 8; head[9] = 2;
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(Buffer.concat(Array(h).fill(row)))),
    chunk("IEND", Buffer.alloc(0))]);
}
