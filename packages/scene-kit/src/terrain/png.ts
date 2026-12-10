// A small PNG reader and writer (8-bit, non-interlaced) on node:zlib.
import { deflateSync, inflateSync } from "node:zlib";

export interface Raster { width: number; height: number; channels: number;
  data: Uint8Array }

const SIG = [137, 80, 78, 71, 13, 10, 26, 10];
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function unfilter(raw: Uint8Array, w: number, h: number, bpp: number) {
  const stride = w * bpp;
  const out = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)] ?? 0;
    for (let i = 0; i < stride; i++) {
      const x = raw[y * (stride + 1) + 1 + i] ?? 0;
      const a = i >= bpp ? out[y * stride + i - bpp] ?? 0 : 0;
      const b = y > 0 ? out[(y - 1) * stride + i] ?? 0 : 0;
      const c = y > 0 && i >= bpp ? out[(y - 1) * stride + i - bpp] ?? 0 : 0;
      const add = ft === 0 ? 0 : ft === 1 ? a : ft === 2 ? b
        : ft === 3 ? (a + b) >> 1 : paeth(a, b, c);
      out[y * stride + i] = (x + add) & 255;
    }
  }
  return out;
}

export function decodePng(buf: Uint8Array): Raster {
  if (SIG.some((v, i) => buf[i] !== v)) throw new Error("png: bad header");
  const dv = new DataView(buf.buffer, buf.byteOffset, buf.byteLength);
  let pos = 8, w = 0, h = 0, ch = 0;
  const idat: Uint8Array[] = [];
  while (pos < buf.length) {
    const len = dv.getUint32(pos);
    const type = String.fromCharCode(...buf.subarray(pos + 4, pos + 8));
    const body = buf.subarray(pos + 8, pos + 8 + len);
    if (type === "IHDR") {
      w = dv.getUint32(pos + 8); h = dv.getUint32(pos + 12);
      ch = CHANNELS[body[9] ?? -1] ?? 0;
      if (body[8] !== 8 || !ch || body[12] !== 0)
        throw new Error("png: only 8-bit non-interlaced, no palette");
    } else if (type === "IDAT") idat.push(body);
    pos += 12 + len;
  }
  const raw = inflateSync(Buffer.concat(idat));
  return { width: w, height: h, channels: ch,
    data: unfilter(raw, w, h, ch) };
}

const CRC = (() => {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
})();

function chunk(type: string, body: Uint8Array): Buffer {
  const out = Buffer.alloc(12 + body.length);
  out.writeUInt32BE(body.length, 0);
  out.write(type, 4, "ascii");
  out.set(body, 8);
  let c = 0xffffffff;
  for (let i = 4; i < 8 + body.length; i++)
    c = (CRC[(c ^ (out[i] ?? 0)) & 255] ?? 0) ^ (c >>> 8);
  out.writeUInt32BE((c ^ 0xffffffff) >>> 0, 8 + body.length);
  return out;
}

export function encodePng(r: Raster): Buffer {
  const type = { 1: 0, 2: 4, 3: 2, 4: 6 }[r.channels];
  if (type === undefined) throw new Error("png: bad channel count");
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(r.width, 0); ihdr.writeUInt32BE(r.height, 4);
  ihdr[8] = 8; ihdr[9] = type;
  const stride = r.width * r.channels;
  const raw = Buffer.alloc((stride + 1) * r.height);
  for (let y = 0; y < r.height; y++)
    raw.set(r.data.subarray(y * stride, (y + 1) * stride),
      y * (stride + 1) + 1);
  return Buffer.concat([Buffer.from(SIG), chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)), chunk("IEND", new Uint8Array())]);
}
