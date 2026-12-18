// A baseline JPEG encoder (4:4:4, one Huffman table pair, the standard
// luminance tables of the specification) so an export needs no library.
import { type MarketingRaster, marketingToRgba8 } from './raster';

const ZZ = [0, 1, 8, 16, 9, 2, 3, 10, 17, 24, 32, 25, 18, 11, 4, 5, 12,
  19, 26, 33, 40, 48, 41, 34, 27, 20, 13, 6, 7, 14, 21, 28, 35, 42, 49,
  56, 57, 50, 43, 36, 29, 22, 15, 23, 30, 37, 44, 51, 58, 59, 52, 45,
  38, 31, 39, 46, 53, 60, 61, 54, 47, 55, 62, 63];
const QL = [16, 11, 10, 16, 24, 40, 51, 61, 12, 12, 14, 19, 26, 58, 60,
  55, 14, 13, 16, 24, 40, 57, 69, 56, 14, 17, 22, 29, 51, 87, 80, 62, 18,
  22, 37, 56, 68, 109, 103, 77, 24, 35, 55, 64, 81, 104, 113, 92, 49, 64,
  78, 87, 103, 121, 120, 101, 72, 92, 95, 98, 112, 100, 103, 99];
const DC_BITS = [0, 1, 5, 1, 1, 1, 1, 1, 1, 0, 0, 0, 0, 0, 0, 0];
const DC_VALS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const AC_BITS = [0, 2, 1, 3, 3, 2, 4, 3, 5, 5, 4, 4, 0, 0, 1, 0x7d];
const AC_VALS = [1, 2, 3, 0, 4, 0x11, 5, 0x12, 0x21, 0x31, 0x41, 6, 0x13,
  0x51, 0x61, 7, 0x22, 0x71, 0x14, 0x32, 0x81, 0x91, 0xa1, 8, 0x23, 0x42,
  0xb1, 0xc1, 0x15, 0x52, 0xd1, 0xf0, 0x24, 0x33, 0x62, 0x72, 0x82, 9,
  0x0a, 0x16, 0x17, 0x18, 0x19, 0x1a, 0x25, 0x26, 0x27, 0x28, 0x29, 0x2a,
  0x34, 0x35, 0x36, 0x37, 0x38, 0x39, 0x3a, 0x43, 0x44, 0x45, 0x46, 0x47,
  0x48, 0x49, 0x4a, 0x53, 0x54, 0x55, 0x56, 0x57, 0x58, 0x59, 0x5a, 0x63,
  0x64, 0x65, 0x66, 0x67, 0x68, 0x69, 0x6a, 0x73, 0x74, 0x75, 0x76, 0x77,
  0x78, 0x79, 0x7a, 0x83, 0x84, 0x85, 0x86, 0x87, 0x88, 0x89, 0x8a, 0x92,
  0x93, 0x94, 0x95, 0x96, 0x97, 0x98, 0x99, 0x9a, 0xa2, 0xa3, 0xa4, 0xa5,
  0xa6, 0xa7, 0xa8, 0xa9, 0xaa, 0xb2, 0xb3, 0xb4, 0xb5, 0xb6, 0xb7, 0xb8,
  0xb9, 0xba, 0xc2, 0xc3, 0xc4, 0xc5, 0xc6, 0xc7, 0xc8, 0xc9, 0xca, 0xd2,
  0xd3, 0xd4, 0xd5, 0xd6, 0xd7, 0xd8, 0xd9, 0xda, 0xe1, 0xe2, 0xe3, 0xe4,
  0xe5, 0xe6, 0xe7, 0xe8, 0xe9, 0xea, 0xf1, 0xf2, 0xf3, 0xf4, 0xf5, 0xf6,
  0xf7, 0xf8, 0xf9, 0xfa];

type Code = [number, number];

function codes(bits: number[], vals: number[]): Map<number, Code> {
  const map = new Map<number, Code>();
  let code = 0, k = 0;
  for (let len = 1; len <= 16; len++) {
    for (let i = 0; i < (bits[len - 1] ?? 0); i++) {
      map.set(vals[k++] ?? 0, [code++, len]);
    }
    code <<= 1;
  }
  return map;
}

class Bits {
  out: number[] = [];
  acc = 0;
  n = 0;
  put(code: number, len: number): void {
    for (let i = len - 1; i >= 0; i--) {
      this.acc = (this.acc << 1) | ((code >> i) & 1);
      if (++this.n === 8) {
        this.out.push(this.acc);
        if (this.acc === 255) this.out.push(0);
        this.acc = 0; this.n = 0;
      }
    }
  }
  flush(): void { while (this.n !== 0) this.put(1, 1); }
}

const COS = Array.from({ length: 64 }, (_, i) =>
  Math.cos(((2 * (i % 8) + 1) * Math.floor(i / 8) * Math.PI) / 16));

function dct(block: number[], q: number[]): number[] {
  const tmp = new Array<number>(64).fill(0);
  const out = new Array<number>(64).fill(0);
  for (let y = 0; y < 8; y++) {
    for (let u = 0; u < 8; u++) {
      let s = 0;
      for (let x = 0; x < 8; x++) {
        s += (block[y * 8 + x] ?? 0) * (COS[u * 8 + x] ?? 0);
      }
      tmp[y * 8 + u] = s * (u === 0 ? Math.SQRT1_2 : 1) / 2;
    }
  }
  for (let u = 0; u < 8; u++) {
    for (let v = 0; v < 8; v++) {
      let s = 0;
      for (let y = 0; y < 8; y++) {
        s += (tmp[y * 8 + u] ?? 0) * (COS[v * 8 + y] ?? 0);
      }
      const f = s * (v === 0 ? Math.SQRT1_2 : 1) / 2;
      out[v * 8 + u] = Math.round(f / (q[v * 8 + u] ?? 1));
    }
  }
  return out;
}

const size = (v: number): number =>
  (v === 0 ? 0 : 32 - Math.clz32(Math.abs(v)));
const amp = (v: number, s: number): number => (v < 0 ? v + (1 << s) - 1 : v);

function block(b: Bits, co: number[], prev: number, dc: Map<number, Code>,
  ac: Map<number, Code>): number {
  const zz = ZZ.map((i) => co[i] ?? 0);
  const d = (zz[0] ?? 0) - prev, s = size(d);
  b.put(...(dc.get(s) ?? [0, 1])); if (s) b.put(amp(d, s), s);
  let run = 0;
  for (let i = 1; i < 64; i++) {
    const v = zz[i] ?? 0;
    if (v === 0) { run++; continue; }
    while (run > 15) { b.put(...(ac.get(0xf0) ?? [0, 1])); run -= 16; }
    const sz = size(v);
    b.put(...(ac.get((run << 4) | sz) ?? [0, 1])); b.put(amp(v, sz), sz);
    run = 0;
  }
  if (run > 0) b.put(...(ac.get(0) ?? [0, 1]));
  return zz[0] ?? 0;
}

function seg(marker: number, body: number[]): number[] {
  return [0xff, marker, (body.length + 2) >> 8, (body.length + 2) & 255,
    ...body];
}

/** A JPEG file of a raster; quality 1..100 (default 90). */
export function marketingJpeg(r: MarketingRaster, quality = 90): Uint8Array {
  const sc = quality < 50 ? 5000 / quality : 200 - quality * 2;
  const q = QL.map((v) => Math.min(255, Math.max(1,
    Math.floor((v * sc + 50) / 100))));
  const dc = codes(DC_BITS, DC_VALS), ac = codes(AC_BITS, AC_VALS);
  const px = marketingToRgba8(r);
  const b = new Bits();
  const prev = [0, 0, 0];
  for (let by = 0; by < r.height; by += 8) {
    for (let bx = 0; bx < r.width; bx += 8) {
      for (let c = 0; c < 3; c++) {
        const blk: number[] = [];
        for (let y = 0; y < 8; y++) {
          for (let x = 0; x < 8; x++) {
            const i = (Math.min(r.height - 1, by + y) * r.width
              + Math.min(r.width - 1, bx + x)) * 4;
            const R = px[i] ?? 0, G = px[i + 1] ?? 0, B = px[i + 2] ?? 0;
            const v = c === 0 ? 0.299 * R + 0.587 * G + 0.114 * B
              : c === 1 ? -0.1687 * R - 0.3313 * G + 0.5 * B + 128
                : 0.5 * R - 0.4187 * G - 0.0813 * B + 128;
            blk.push(v - 128);
          }
        }
        prev[c] = block(b, dct(blk, q), prev[c] ?? 0, dc, ac);
      }
    }
  }
  b.flush();
  const w = r.width, h = r.height;
  const out = [0xff, 0xd8,
    ...seg(0xdb, [0, ...ZZ.map((i) => q[i] ?? 1)]),
    ...seg(0xc0, [8, h >> 8, h & 255, w >> 8, w & 255, 3,
      1, 0x11, 0, 2, 0x11, 0, 3, 0x11, 0]),
    ...seg(0xc4, [0x00, ...DC_BITS, ...DC_VALS]),
    ...seg(0xc4, [0x10, ...AC_BITS, ...AC_VALS]),
    ...seg(0xda, [3, 1, 0, 2, 0, 3, 0, 0, 63, 0]),
    ...b.out, 0xff, 0xd9];
  return new Uint8Array(out);
}
