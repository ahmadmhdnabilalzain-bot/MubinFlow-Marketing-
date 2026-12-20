// Small synthetic pictures and depth maps shared by the tests.
import { marketingRaster, type MarketingRaster }
  from "@payroll/marketing-image-effects";
import type { DepthMap } from "../src/index";

export const W = 64, H = 48;

export function depthOf(fn: (x: number, y: number) => number,
  w = W, h = H): DepthMap {
  const data = new Float32Array(w * h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) data[y * w + x] = fn(x, y);
  return { width: w, height: h, data };
}

export function pictureOf(fn: (x: number, y: number) =>
  [number, number, number, number?], w = W, h = H): MarketingRaster {
  const r = marketingRaster(w, h);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [R, G, B, A = 1] = fn(x, y);
      r.data.set([R, G, B, A], (y * w + x) * 4);
    }
  return r;
}

export const grey = (v: number): [number, number, number] => [v, v, v];
export const lum = (r: MarketingRaster, x: number, y: number): number => {
  const i = (y * r.width + x) * 4;
  return (r.data[i]! + r.data[i + 1]! + r.data[i + 2]!) / 3;
};
export const meanLum = (r: MarketingRaster, x0: number, x1: number,
  y0 = 0, y1 = r.height): number => {
  let s = 0, n = 0;
  for (let y = y0; y < y1; y++)
    for (let x = x0; x < x1; x++) { s += lum(r, x, y); n++; }
  return s / n;
};
export const meanDiff = (a: MarketingRaster, b: MarketingRaster): number => {
  let s = 0;
  for (let i = 0; i < a.data.length; i++)
    s += Math.abs(a.data[i]! - b.data[i]!);
  return s / a.data.length;
};
