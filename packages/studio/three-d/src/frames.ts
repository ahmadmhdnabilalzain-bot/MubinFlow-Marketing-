// Reading and measuring rendered frames (used by the tests and by
// anyone who wants to check a render without looking at it).
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { PNG } from "pngjs";

export interface Frame { width: number; height: number; data: Uint8Array }

export function readFrame(file: string): Frame {
  const p = PNG.sync.read(readFileSync(file));
  return { width: p.width, height: p.height, data: p.data };
}

export const hashFile = (file: string) =>
  createHash("sha256").update(readFileSync(file)).digest("hex");

/** Relative luminance of sRGB 8-bit pixels, 0..1, gamma-encoded. */
export function luma(f: Frame): Float32Array {
  const out = new Float32Array(f.width * f.height);
  for (let i = 0; i < out.length; i++) {
    out[i] = (0.2126 * f.data[i * 4]! + 0.7152 * f.data[i * 4 + 1]! +
      0.0722 * f.data[i * 4 + 2]!) / 255;
  }
  return out;
}

export function percentile(v: Float32Array, p: number): number {
  const s = Float32Array.from(v).sort();
  return s[Math.min(s.length - 1, Math.floor(p * s.length))]!;
}

export function meanAbsDiff(a: Frame, b: Frame): number {
  const la = luma(a), lb = luma(b);
  let s = 0;
  for (let i = 0; i < la.length; i++) s += Math.abs(la[i]! - lb[i]!);
  return s / la.length;
}

/**
 * Of the pixels that sit on a strong edge, the share whose value is
 * between the two sides (an anti-aliased edge has them; a hard,
 * aliased one jumps straight from one side to the other).
 */
export function edgeSoftness(f: Frame): number {
  const l = luma(f), w = f.width, h = f.height;
  let edge = 0, soft = 0;
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      let lo = 9, hi = -9;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const v = l[(y + dy) * w + x + dx]!;
        lo = Math.min(lo, v); hi = Math.max(hi, v);
      }
      if (hi - lo < 0.3) continue;
      edge++;
      const v = l[y * w + x]!, r = hi - lo;
      if (v > lo + 0.2 * r && v < hi - 0.2 * r) soft++;
    }
  }
  return edge ? soft / edge : 0;
}

/** Bounding box of pixels brighter than the threshold (0..1 luma). */
export function brightBox(f: Frame, threshold: number) {
  const l = luma(f);
  let x0 = f.width, y0 = f.height, x1 = -1, y1 = -1, n = 0;
  for (let i = 0; i < l.length; i++) {
    if (l[i]! < threshold) continue;
    const x = i % f.width, y = Math.floor(i / f.width);
    x0 = Math.min(x0, x); x1 = Math.max(x1, x);
    y0 = Math.min(y0, y); y1 = Math.max(y1, y); n++;
  }
  return { x0, y0, x1, y1, count: n, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

export const alphaAt = (f: Frame, x: number, y: number) =>
  f.data[(y * f.width + x) * 4 + 3]!;

/** Hash of the decoded RGBA pixels (PNG bytes can differ in metadata). */
export const hashPixels = (file: string) =>
  createHash("sha256").update(readFrame(file).data).digest("hex");

/** Mean squared Laplacian in a box: high in focus, low when blurred. */
export function sharpness(f: Frame, box: { x0: number; y0: number;
  x1: number; y1: number }): number {
  const l = luma(f), w = f.width;
  let s = 0, n = 0;
  for (let y = Math.max(1, box.y0); y < Math.min(f.height - 1, box.y1); y++) {
    for (let x = Math.max(1, box.x0); x < Math.min(w - 1, box.x1); x++) {
      const v = 4 * l[y * w + x]! - l[y * w + x - 1]! - l[y * w + x + 1]!
        - l[(y - 1) * w + x]! - l[(y + 1) * w + x]!;
      s += v * v; n++;
    }
  }
  return n ? s / n : 0;
}
