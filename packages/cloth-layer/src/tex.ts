// Reading a picture by UV: a small bilinear sampler and a mix.
import type { MarketingRaster } from "@payroll/marketing-image-effects";

export type Rgb = readonly [number, number, number];

export const mix = (a: number, b: number, t: number): number =>
  a + (b - a) * t;

const px = (r: MarketingRaster, x: number, y: number, k: number): number => {
  const cx = Math.min(r.width - 1, Math.max(0, x));
  const cy = Math.min(r.height - 1, Math.max(0, y));
  return r.data[(cy * r.width + cx) * 4 + k] ?? 0;
};

/** The picture's colour at u, v in 0..1 (bilinear, edge held). */
export function texAt(r: MarketingRaster, u: number, v: number): Rgb {
  const x = Math.min(1, Math.max(0, u)) * (r.width - 1);
  const y = Math.min(1, Math.max(0, v)) * (r.height - 1);
  const x0 = Math.floor(x), y0 = Math.floor(y), fx = x - x0, fy = y - y0;
  const ch = (k: number) => mix(mix(px(r, x0, y0, k), px(r, x0 + 1, y0, k),
    fx), mix(px(r, x0, y0 + 1, k), px(r, x0 + 1, y0 + 1, k), fx), fy);
  return [ch(0), ch(1), ch(2)];
}

/** An empty picture (the browser build must not pull the node-only
 * parts of the image-effects package, so these two are local). */
export const newRaster = (width: number, height: number): MarketingRaster =>
  ({ width, height, data: new Float32Array(width * height * 4) });

export function toRgba8(r: MarketingRaster): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(r.data.length));
  for (let i = 0; i < out.length; i++)
    out[i] = Math.round(Math.min(1, Math.max(0, r.data[i] ?? 0)) * 255);
  return out;
}
