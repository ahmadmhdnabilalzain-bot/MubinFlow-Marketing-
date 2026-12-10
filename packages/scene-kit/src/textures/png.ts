// PNG in and out, 8-bit, not interlaced: what image models return.
import { crc32, deflateSync, inflateSync } from "node:zlib";
import { makeRaster, type Raster } from "./raster";

const SIGNATURE = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
const CHANNELS: Record<number, number> = { 0: 1, 2: 3, 4: 2, 6: 4 };

function chunk(type: string, body: Buffer): Buffer {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, tail]);
}

export function encodePng(r: Raster): Uint8Array {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(r.w, 0);
  ihdr.writeUInt32BE(r.h, 4);
  ihdr[8] = 8; ihdr[9] = 6;
  const stride = r.w * 4;
  const raw = Buffer.alloc((stride + 1) * r.h);
  for (let y = 0; y < r.h; y++) {
    raw[y * (stride + 1)] = 0;
    raw.set(r.data.subarray(y * stride, (y + 1) * stride),
      y * (stride + 1) + 1);
  }
  return Buffer.concat([SIGNATURE, chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw)), chunk("IEND", Buffer.alloc(0))]);
}

function paeth(a: number, b: number, c: number): number {
  const p = a + b - c;
  const pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

function unfilter(raw: Buffer, w: number, h: number, bpp: number): Buffer {
  const stride = w * bpp;
  const out = Buffer.alloc(stride * h);
  for (let y = 0; y < h; y++) {
    const ft = raw[y * (stride + 1)]!;
    if (ft > 4) throw new Error(`png: filter ${ft} is not valid`);
    for (let x = 0; x < stride; x++) {
      const v = raw[y * (stride + 1) + 1 + x]!;
      const a = x >= bpp ? out[y * stride + x - bpp]! : 0;
      const b = y > 0 ? out[(y - 1) * stride + x]! : 0;
      const c = x >= bpp && y > 0 ? out[(y - 1) * stride + x - bpp]! : 0;
      const add = [0, a, b, (a + b) >> 1, paeth(a, b, c)][ft]!;
      out[y * stride + x] = (v + add) & 255;
    }
  }
  return out;
}

export function decodePng(bytes: Uint8Array): Raster {
  const b = Buffer.from(bytes);
  if (!b.subarray(0, 8).equals(SIGNATURE)) throw new Error("not a png");
  let pos = 8, w = 0, h = 0, ct = -1;
  const idat: Buffer[] = [];
  while (pos < b.length) {
    const n = b.readUInt32BE(pos);
    const type = b.toString("ascii", pos + 4, pos + 8);
    const body = b.subarray(pos + 8, pos + 8 + n);
    if (type === "IHDR") {
      w = body.readUInt32BE(0); h = body.readUInt32BE(4); ct = body[9]!;
      if (body[8] !== 8 || body[12] !== 0 || !CHANNELS[ct]) {
        throw new Error("png: only 8-bit, not interlaced, grey/RGB/RGBA");
      }
    } else if (type === "IDAT") idat.push(body);
    else if (type === "IEND") break;
    pos += 12 + n;
  }
  if (!w || !idat.length) throw new Error("png: no picture data");
  const bpp = CHANNELS[ct]!;
  const px = unfilter(inflateSync(Buffer.concat(idat)), w, h, bpp);
  const r = makeRaster(w, h);
  for (let i = 0; i < w * h; i++) {
    const s = i * bpp, d = i * 4;
    const grey = bpp <= 2;
    r.data[d] = px[s]!;
    r.data[d + 1] = grey ? px[s]! : px[s + 1]!;
    r.data[d + 2] = grey ? px[s]! : px[s + 2]!;
    r.data[d + 3] = bpp === 4 ? px[s + 3]! : bpp === 2 ? px[s + 1]! : 255;
  }
  return r;
}
