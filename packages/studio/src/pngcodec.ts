// Decode and encode 8-bit PNG with node:zlib, and move between 8-bit
// sRGB and linear-light floats through lookup tables built once.
// No dependency: Chromium and FFmpeg write non-interlaced 8-bit.
import zlib from 'node:zlib';
import type { FinishImage } from './finish';

const SIG = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

export interface Raw {
  width: number;
  height: number;
  /** RGBA, 8 bits, row by row. */
  rgba: Uint8Array;
}

function crcTable(): Uint32Array {
  const t = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c >>> 0;
  }
  return t;
}
const CRC = crcTable();
const crc32 = (b: Buffer): number => {
  let c = 0xffffffff;
  for (let i = 0; i < b.length; i++) {
    c = (CRC[(c ^ (b[i] as number)) & 255] as number) ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
};

function chunk(type: string, data: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(data.length, 0);
  head.write(type, 4, 'latin1');
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), data])), 0);
  return Buffer.concat([head, data, crc]);
}

function unfilter(
  data: Buffer, w: number, h: number, bpp: number,
): Uint8Array {
  const stride = w * bpp;
  const out = new Uint8Array(stride * h);
  for (let y = 0; y < h; y++) {
    const ft = data[y * (stride + 1)] as number;
    const src = y * (stride + 1) + 1;
    const o = y * stride;
    for (let i = 0; i < stride; i++) {
      const a = i >= bpp ? out[o + i - bpp] as number : 0;
      const b = y > 0 ? out[o - stride + i] as number : 0;
      const c = y > 0 && i >= bpp ? out[o - stride + i - bpp] as number : 0;
      let v = data[src + i] as number;
      if (ft === 1) v += a;
      else if (ft === 2) v += b;
      else if (ft === 3) v += (a + b) >> 1;
      else if (ft === 4) {
        const pa = Math.abs(b - c);
        const pb = Math.abs(a - c);
        const pc = Math.abs(a + b - 2 * c);
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
      }
      out[o + i] = v & 255;
    }
  }
  return out;
}

export function decodePng(png: Buffer): Raw {
  if (!png.subarray(0, 8).equals(SIG)) throw new Error('not a PNG');
  let width = 0;
  let height = 0;
  let type = 0;
  const idat: Buffer[] = [];
  for (let p = 8; p < png.length;) {
    const len = png.readUInt32BE(p);
    const name = png.toString('latin1', p + 4, p + 8);
    const body = png.subarray(p + 8, p + 8 + len);
    if (name === 'IHDR') {
      width = body.readUInt32BE(0);
      height = body.readUInt32BE(4);
      type = body[9] as number;
      if (body[8] !== 8 || body[12] !== 0 || (type !== 2 && type !== 6)) {
        throw new Error('only 8-bit RGB or RGBA, not interlaced');
      }
    } else if (name === 'IDAT') idat.push(body);
    p += 12 + len;
  }
  const bpp = type === 6 ? 4 : 3;
  const px = unfilter(zlib.inflateSync(Buffer.concat(idat)), width, height,
    bpp);
  if (bpp === 4) return { width, height, rgba: px };
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0, j = 0; i < px.length; i += 3, j += 4) {
    rgba[j] = px[i] as number;
    rgba[j + 1] = px[i + 1] as number;
    rgba[j + 2] = px[i + 2] as number;
    rgba[j + 3] = 255;
  }
  return { width, height, rgba };
}

/** RGB PNG (alpha is dropped: frames are opaque). Filter 0, level 1. */
export function encodePng(r: Raw): Buffer {
  const stride = r.width * 3;
  const raw = Buffer.alloc((stride + 1) * r.height);
  for (let y = 0; y < r.height; y++) {
    let o = y * (stride + 1) + 1;
    for (let x = 0, i = y * r.width * 4; x < r.width; x++, i += 4) {
      raw[o++] = r.rgba[i] as number;
      raw[o++] = r.rgba[i + 1] as number;
      raw[o++] = r.rgba[i + 2] as number;
    }
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(r.width, 0);
  ihdr.writeUInt32BE(r.height, 4);
  ihdr[8] = 8;
  ihdr[9] = 2;
  return Buffer.concat([SIG, chunk('IHDR', ihdr),
    chunk('IDAT', zlib.deflateSync(raw, { level: 1 })),
    chunk('IEND', Buffer.alloc(0))]);
}

const srgbToLin = (v: number): number => (v <= 0.04045
  ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4);
const linToSrgb = (v: number): number => (v <= 0.0031308
  ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055);

const TO_LIN = Float32Array.from({ length: 256 }, (_, i) =>
  srgbToLin(i / 255));
const STEPS = 65535;
const TO_SRGB = Uint8Array.from({ length: STEPS + 1 }, (_, i) =>
  Math.round(linToSrgb(i / STEPS) * 255));

export function toLinear(r: Raw): FinishImage {
  const data = new Float32Array(r.rgba.length);
  for (let i = 0; i < data.length; i += 4) {
    data[i] = TO_LIN[r.rgba[i] as number] as number;
    data[i + 1] = TO_LIN[r.rgba[i + 1] as number] as number;
    data[i + 2] = TO_LIN[r.rgba[i + 2] as number] as number;
    data[i + 3] = (r.rgba[i + 3] as number) / 255;
  }
  return { width: r.width, height: r.height, data };
}

export function fromLinear(img: FinishImage): Raw {
  const rgba = new Uint8Array(img.data.length);
  const q = (v: number): number => TO_SRGB[
    Math.min(STEPS, Math.max(0, Math.round(v * STEPS)))] as number;
  for (let i = 0; i < rgba.length; i += 4) {
    rgba[i] = q(img.data[i] as number);
    rgba[i + 1] = q(img.data[i + 1] as number);
    rgba[i + 2] = q(img.data[i + 2] as number);
    rgba[i + 3] = 255;
  }
  return { width: img.width, height: img.height, rgba };
}
