// The "veil": a one-bit halftone or Bayer-dithered copy of a colour
// picture, in two inks. The cursor burns the veil away to the colour.
// Pure CPU maths on RGBA bytes, so a test can measure it. The Bayer
// table is the one the post chain already ships (web-b/post/dither).
import { bayer } from "../../web-b/post/dither";

export interface Raster {
  data: Uint8ClampedArray; width: number; height: number;
}
export type VeilMode = "halftone" | "dither";
export interface VeilOptions {
  mode: VeilMode;
  /** Halftone cell, or dither block, in px. */
  cell?: number | undefined;
  ink?: [number, number, number] | undefined;
  paper?: [number, number, number] | undefined;
}

const luma = (r: number, g: number, b: number): number =>
  (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;

/** The veil of `src`: same size, every pixel one of two inks. */
export function renderVeil(src: Raster, o: VeilOptions): Raster {
  const cell = Math.max(2, Math.round(o.cell ?? 6));
  const ink = o.ink ?? [17, 17, 20], paper = o.paper ?? [244, 239, 230];
  const out = new Uint8ClampedArray(src.data.length);
  const lit = o.mode === "halftone" ? halftone(src, cell)
    : ditherBits(src, cell);
  for (let i = 0; i < lit.length; i++) {
    const c = lit[i] ? paper : ink;
    out[i * 4] = c[0]; out[i * 4 + 1] = c[1]; out[i * 4 + 2] = c[2];
    out[i * 4 + 3] = 255;
  }
  return { data: out, width: src.width, height: src.height };
}

// 1 where the pixel shows paper, 0 where it shows ink.
function ditherBits(src: Raster, cell: number): Uint8Array {
  const { width: w, height: h, data } = src, t = bayer(8);
  const bits = new Uint8Array(w * h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    const v = luma(data[i]!, data[i + 1]!, data[i + 2]!);
    const th = t.data[(Math.floor(y / cell) % 8) * 8
      + (Math.floor(x / cell) % 8)]!;
    bits[y * w + x] = v > th ? 1 : 0;
  }
  return bits;
}

// A dot in each cell, on a 45 degree screen: the dot grows as the
// picture darkens, so ink area follows tone.
function halftone(src: Raster, cell: number): Uint8Array {
  const { width: w, height: h, data } = src, bits = new Uint8Array(w * h);
  const cos = Math.SQRT1_2, sin = Math.SQRT1_2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = (x * cos + y * sin) / cell, v = (-x * sin + y * cos) / cell;
    const du = u - Math.round(u), dv = v - Math.round(v);
    const dist = Math.hypot(du, dv);
    const i = (y * w + x) * 4;
    const tone = luma(data[i]!, data[i + 1]!, data[i + 2]!);
    const radius = Math.sqrt(1 - tone) * 0.7071;
    bits[y * w + x] = dist < radius ? 0 : 1;
  }
  return bits;
}

/** Share of pixels showing paper: the tone the veil keeps. */
export function paperShare(r: Raster, paper: [number, number, number]):
number {
  let n = 0;
  for (let i = 0; i < r.data.length; i += 4) {
    if (r.data[i] === paper[0] && r.data[i + 1] === paper[1]
      && r.data[i + 2] === paper[2]) n++;
  }
  return n / (r.data.length / 4);
}
