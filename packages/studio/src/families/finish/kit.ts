// Shared pieces of the finish steps: blur, brightness, hex colours,
// a seeded hash. Linear light throughout; nothing here keeps state.
import type { FinishImage } from '../../finish';

export const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

/** A "#rrggbb" colour as linear-light floats. */
export function hexLinear(hex: string): [number, number, number] {
  const c = (i: number): number => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return [c(1), c(3), c(5)];
}

/** Rec. 709 brightness of a linear pixel at index i. */
export const lum = (d: Float32Array, i: number): number =>
  0.2126 * (d[i] as number) + 0.7152 * (d[i + 1] as number)
  + 0.0722 * (d[i + 2] as number);

/** Integer hash of three numbers to 0 up to 1 (no clock, no state). */
export function hash3(a: number, b: number, c: number): number {
  let h = Math.imul(a | 0, 0x27d4eb2d) ^ Math.imul(b | 0, 0x165667b1)
    ^ Math.imul(c | 0, 0x9e3779b1);
  h = Math.imul(h ^ (h >>> 15), 0x85ebca6b);
  h = Math.imul(h ^ (h >>> 13), 0xc2b2ae35);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function boxPass(
  src: Float32Array, dst: Float32Array, n: number, step: number,
  count: number, r: number,
): void {
  const win = 2 * r + 1;
  for (let line = 0; line < count; line++) {
    const o = line * (step === 1 ? n : 1);
    const at = (k: number): number => src[o + Math.min(n - 1,
      Math.max(0, k)) * step] as number;
    let sum = 0;
    for (let k = -r; k <= r; k++) sum += at(k);
    for (let k = 0; k < n; k++) {
      dst[o + k * step] = sum / win;
      sum += at(k + r + 1) - at(k - r);
    }
  }
}

/** Three box passes each way: close to a Gaussian of `radius` px
 * (standard deviation about radius / 2). One float plane in, new out. */
export function blurPlane(
  plane: Float32Array, w: number, h: number, radius: number,
): Float32Array {
  const r = Math.max(1, Math.round(radius / 2));
  let a = Float32Array.from(plane);
  const b = new Float32Array(plane.length);
  for (let i = 0; i < 3; i++) {
    boxPass(a, b, w, 1, h, r);
    boxPass(b, a, h, w, w, r);
  }
  return a;
}

/** Splits an RGBA image into three float planes. */
export function planes(img: FinishImage): Float32Array[] {
  const n = img.width * img.height;
  const out = [0, 1, 2].map(() => new Float32Array(n));
  for (let i = 0, j = 0; j < n; i += 4, j++) {
    for (let c = 0; c < 3; c++) {
      (out[c] as Float32Array)[j] = img.data[i + c] as number;
    }
  }
  return out;
}

/** Bilinear sample of a plane at (x, y), edges held. */
export function sample(
  pl: Float32Array, w: number, h: number, x: number, y: number,
): number {
  const xf = Math.min(w - 1, Math.max(0, x));
  const yf = Math.min(h - 1, Math.max(0, y));
  const x0 = Math.floor(xf);
  const y0 = Math.floor(yf);
  const x1 = Math.min(w - 1, x0 + 1);
  const y1 = Math.min(h - 1, y0 + 1);
  const tx = xf - x0;
  const ty = yf - y0;
  const v = (xx: number, yy: number): number => pl[yy * w + xx] as number;
  return (v(x0, y0) * (1 - tx) + v(x1, y0) * tx) * (1 - ty)
    + (v(x0, y1) * (1 - tx) + v(x1, y1) * tx) * ty;
}

export interface Small {
  w: number;
  h: number;
  pl: Float32Array;
}

/** A plane averaged down by a whole factor (for wide, soft blurs). */
export function reduce(
  pl: Float32Array, w: number, h: number, f: number,
): Small {
  const sw = Math.ceil(w / f);
  const sh = Math.ceil(h / f);
  const out = new Float32Array(sw * sh);
  const cnt = new Float32Array(sw * sh);
  for (let y = 0; y < h; y++) {
    const row = Math.floor(y / f) * sw;
    for (let x = 0; x < w; x++) {
      const j = row + Math.floor(x / f);
      out[j] = (out[j] as number) + (pl[y * w + x] as number);
      cnt[j] = (cnt[j] as number) + 1;
    }
  }
  for (let j = 0; j < out.length; j++) {
    out[j] = (out[j] as number) / (cnt[j] as number);
  }
  return { w: sw, h: sh, pl: out };
}

/** Value of a reduced plane at full-size pixel (x, y). */
export const grow = (s: Small, f: number, x: number, y: number): number =>
  sample(s.pl, s.w, s.h, (x + 0.5) / f - 0.5, (y + 0.5) / f - 0.5);

/** Rows of the picture an effect leaves alone, as shares of the
 * height (text and logos sit in them). 0 and 0 is no spared band. */
export interface Spare {
  spareFrom: number;
  spareTo: number;
}

/** 1 outside the spared band, 0 inside it, a soft edge of 3 per cent
 * of the height between. `v` is a row as a share of the height. */
export function spareGain(v: number, s: Spare): number {
  if (s.spareTo <= s.spareFrom) return 1;
  const e = 0.03;
  const d = Math.max(s.spareFrom - v, v - s.spareTo);
  const t = Math.min(1, Math.max(0, d / e + 0.5));
  return t * t * (3 - 2 * t);
}
