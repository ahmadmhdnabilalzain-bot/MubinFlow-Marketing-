// Reads 8 and 16 bit PNG pixels (no interlace) so tests can look at them.
import { readFileSync } from "node:fs";
import { inflateSync } from "node:zlib";

export interface Img { width: number; height: number; channels: number;
  depth: number; data: number[] }

export function readPng(file: string): Img {
  const b = readFileSync(file);
  let o = 8, w = 0, h = 0, depth = 8, type = 6;
  const parts: Buffer[] = [];
  while (o < b.length) {
    const n = b.readUInt32BE(o), kind = b.toString("ascii", o + 4, o + 8);
    const body = b.subarray(o + 8, o + 8 + n);
    if (kind === "IHDR") {
      w = body.readUInt32BE(0); h = body.readUInt32BE(4);
      depth = body[8]!; type = body[9]!;
    } else if (kind === "IDAT") parts.push(body);
    o += 12 + n;
  }
  const channels = { 0: 1, 2: 3, 4: 2, 6: 4 }[type] ?? 4;
  const bpp = (channels * depth) / 8, stride = w * bpp;
  const raw = inflateSync(Buffer.concat(parts));
  const out = Buffer.alloc(h * stride);
  for (let y = 0; y < h; y++) unfilter(raw, out, y, stride, bpp);
  const data: number[] = [];
  const step = depth / 8;
  for (let i = 0; i < out.length; i += step) {
    data.push(step === 2 ? out.readUInt16BE(i) / 65535 : out[i]! / 255);
  }
  return { width: w, height: h, channels, depth, data };
}

function unfilter(raw: Buffer, out: Buffer, y: number, stride: number,
  bpp: number): void {
  const f = raw[y * (stride + 1)]!, src = y * (stride + 1) + 1;
  for (let x = 0; x < stride; x++) {
    const a = x >= bpp ? out[y * stride + x - bpp]! : 0;
    const up = y > 0 ? out[(y - 1) * stride + x]! : 0;
    const c = y > 0 && x >= bpp ? out[(y - 1) * stride + x - bpp]! : 0;
    const v = raw[src + x]!;
    const p = a + up - c, pa = Math.abs(p - a), pb = Math.abs(p - up),
      pc = Math.abs(p - c);
    const paeth = pa <= pb && pa <= pc ? a : pb <= pc ? up : c;
    const add = [0, a, up, (a + up) >> 1, paeth][f]!;
    out[y * stride + x] = (v + add) & 255;
  }
}

/** Value of channel k at pixel (x, y), 0 to 1. */
export const at = (i: Img, x: number, y: number, k = 0): number =>
  i.data[(y * i.width + x) * i.channels + k]!;
