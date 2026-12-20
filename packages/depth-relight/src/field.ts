// Reading a depth map or a picture between its pixels. Texel centres
// sit at (i + 0.5) / size and the edge is held, as a GPU does it, so
// the CPU reference and the shader agree.
import type { DepthMap, MarketingRaster } from "./types";

export const clamp = (v: number, lo = 0, hi = 1): number =>
  v < lo ? lo : v > hi ? hi : v;
export const smoothstep = (a: number, b: number, v: number): number => {
  const t = clamp((v - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export const newRaster = (width: number, height: number,
  data?: Float32Array): MarketingRaster =>
  ({ width, height, data: data ?? new Float32Array(width * height * 4) });

export function toRgba8(r: MarketingRaster):
Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(new ArrayBuffer(r.data.length));
  for (let i = 0; i < out.length; i++)
    out[i] = Math.round(clamp(r.data[i] ?? 0) * 255);
  return out;
}

type Grid = { width: number; height: number };
type Tap = { i00: number; i10: number; i01: number; i11: number;
  fx: number; fy: number };

function tap(g: Grid, u: number, v: number): Tap {
  const x = u * g.width - 0.5, y = v * g.height - 0.5;
  const x0 = Math.floor(x), y0 = Math.floor(y);
  const cx = (n: number) => clamp(n, 0, g.width - 1);
  const cy = (n: number) => clamp(n, 0, g.height - 1);
  return { fx: x - x0, fy: y - y0,
    i00: cy(y0) * g.width + cx(x0), i10: cy(y0) * g.width + cx(x0 + 1),
    i01: cy(y0 + 1) * g.width + cx(x0),
    i11: cy(y0 + 1) * g.width + cx(x0 + 1) };
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/** Bilinear depth at a position in 0..1. */
export function depthAt(d: DepthMap, u: number, v: number): number {
  const t = tap(d, u, v), a = d.data;
  return lerp(lerp(a[t.i00]!, a[t.i10]!, t.fx),
    lerp(a[t.i01]!, a[t.i11]!, t.fx), t.fy);
}

/** Bilinear RGBA of a picture at a position in 0..1. */
export function colourAt(r: MarketingRaster, u: number, v: number):
number[] {
  const t = tap(r, u, v), a = r.data;
  return [0, 1, 2, 3].map((k) => lerp(
    lerp(a[t.i00 * 4 + k]!, a[t.i10 * 4 + k]!, t.fx),
    lerp(a[t.i01 * 4 + k]!, a[t.i11 * 4 + k]!, t.fx), t.fy));
}
