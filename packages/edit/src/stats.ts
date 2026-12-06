// Numbers read from frames: exposure, colour balance, skin share,
// sharpness and noise. Frames are RGB bytes; every figure is on a
// 0 to 1 scale unless it says otherwise. One method serves the looking,
// the matching and the proof, so before and after are comparable.
import type { Raw } from "./ff";

export type Measures = {
  /** Luma (Rec. 709 weights on the encoded values). */
  luma: { mean: number; p1: number; p50: number; p99: number };
  /** Share of pixels at or above 0.985 and at or below 0.02. */
  clipped: number;
  crushed: number;
  /** Mean and spread of each channel. */
  rgb: { mean: [number, number, number]; std: [number, number, number] };
  /** Red over green and blue over green: gray-world balance. */
  balance: { rg: number; bg: number; cast: "warm" | "cool" | "neutral" };
  saturation: number;
  /** Share of pixels in the skin-colour range. */
  skin: number;
  /** Mean strength of edges: higher is sharper. */
  sharpness: number;
  /** Fine grain left after a blur, in 0..1 of full scale. */
  noise: number;
  exposure: "under" | "over" | "ok";
};

const SKIN = { cb: [97, 126], cr: [136, 172] } as const;

type Acc = { hist: Float64Array; sum: number[]; sq: number[];
  sat: number; skin: number; edge: number; grain: number; n: number };

const luma = (r: number, g: number, b: number) =>
  0.2126 * r + 0.7152 * g + 0.0722 * b;

function pixels(f: Uint8Array, w: number, h: number, a: Acc) {
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 3;
      const r = f[i] as number;
      const g = f[i + 1] as number;
      const b = f[i + 2] as number;
      const l = luma(r, g, b);
      a.hist[Math.min(255, Math.round(l))]! += 1;
      [r, g, b].forEach((v, c) => {
        a.sum[c]! += v; a.sq[c]! += v * v;
      });
      const mx = Math.max(r, g, b);
      a.sat += mx ? (mx - Math.min(r, g, b)) / mx : 0;
      const cb = 128 - 0.1687 * r - 0.3313 * g + 0.5 * b;
      const cr = 128 + 0.5 * r - 0.4187 * g - 0.0813 * b;
      if (cb >= SKIN.cb[0] && cb <= SKIN.cb[1] && cr >= SKIN.cr[0]
        && cr <= SKIN.cr[1] && l > 40) a.skin += 1;
      a.n += 1;
    }
  }
}

/** Mean absolute second difference (edges) and the residual after a
 * 3 x 3 mean (grain), on luma. */
function detail(f: Uint8Array, w: number, h: number, a: Acc) {
  const L = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) {
    L[i] = luma(f[i * 3] as number, f[i * 3 + 1] as number,
      f[i * 3 + 2] as number);
  }
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const lap = 4 * L[i]! - L[i - 1]! - L[i + 1]! - L[i - w]! - L[i + w]!;
      a.edge += Math.abs(lap);
      const m = (L[i - 1]! + L[i + 1]! + L[i - w]! + L[i + w]!
        + L[i - w - 1]! + L[i - w + 1]! + L[i + w - 1]! + L[i + w + 1]!
        + L[i]!) / 9;
      a.grain += Math.abs(L[i]! - m);
    }
  }
}

function quantile(hist: Float64Array, total: number, q: number): number {
  let run = 0;
  for (let i = 0; i < 256; i++) {
    run += hist[i] as number;
    if (run >= q * total) return i / 255;
  }
  return 1;
}

function shape(a: Acc, raw: Raw, frames: number): Measures {
  const n = a.n;
  const mean = a.sum.map((s) => s / n / 255) as [number, number, number];
  const std = a.sq.map((s, c) => Math.sqrt(Math.max(0,
    s / n - (a.sum[c]! / n) ** 2)) / 255) as [number, number, number];
  const q = (p: number) => quantile(a.hist, n, p);
  const lo = a.hist.slice(0, 6).reduce((s, v) => s + v, 0) / n;
  const hi = a.hist.slice(251).reduce((s, v) => s + v, 0) / n;
  const bal = { rg: mean[0] / (mean[1] || 1e-6), bg: mean[2]
    / (mean[1] || 1e-6) };
  const tilt = Math.log(bal.rg / bal.bg);
  const m = luma(mean[0], mean[1], mean[2]);
  const px = raw.w * raw.h * frames;
  return { luma: { mean: m, p1: q(0.01), p50: q(0.5), p99: q(0.99) },
    clipped: hi, crushed: lo, rgb: { mean, std },
    balance: { ...bal, cast: tilt > 0.12 ? "warm" : tilt < -0.12
      ? "cool" : "neutral" },
    saturation: a.sat / n, skin: a.skin / n,
    sharpness: a.edge / px / 255, noise: a.grain / px / 255,
    exposure: m < 0.28 ? "under" : m > 0.72 || hi > 0.02 ? "over" : "ok" };
}

/** The measures of a set of frames, pooled. */
export function measure(raw: Raw): Measures {
  const a: Acc = { hist: new Float64Array(256), sum: [0, 0, 0],
    sq: [0, 0, 0], sat: 0, skin: 0, edge: 0, grain: 0, n: 0 };
  for (const f of raw.data) {
    pixels(f, raw.w, raw.h, a);
    detail(f, raw.w, raw.h, a);
  }
  return shape(a, raw, Math.max(1, raw.data.length));
}

/** How far two shots' colour and light are apart: the distance
 * between their mean RGB, and between their spreads, each on the
 * 0 to 255 scale (the figure the match is judged on). */
export function distance(a: Measures, b: Measures):
{ mean: number; spread: number } {
  const d = (x: number[], y: number[]) => Math.sqrt(x.reduce((s, v, i) =>
    s + (v - (y[i] as number)) ** 2, 0) / 3) * 255;
  return { mean: d(a.rgb.mean, b.rgb.mean), spread: d(a.rgb.std, b.rgb.std) };
}
