// The small drawing and colour tools the five effects share. Pixels are
// float RGBA 0..1 in the image-effects raster.
import {
  type MarketingRaster, marketingRaster,
} from '@payroll/marketing-image-effects';

export type Rgb = readonly [number, number, number];

export const clamp = (v: number, lo = 0, hi = 1): number =>
  v < lo ? lo : v > hi ? hi : v;
export const mix = (a: number, b: number, t: number): number =>
  a + (b - a) * t;
export const luma = (c: Rgb): number =>
  0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];

export function hex(s: string): Rgb {
  const m = /^#?([0-9a-f]{6})$/i.exec(s);
  if (!m) throw new Error(`bad colour "${s}": use #rrggbb`);
  const n = parseInt(m[1] as string, 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255,
    (n & 255) / 255];
}

export function toHex(c: Rgb): string {
  const h = (v: number): string => Math.round(clamp(v) * 255)
    .toString(16).padStart(2, '0');
  return `#${h(c[0])}${h(c[1])}${h(c[2])}`;
}

/** Seeded random in 0..1 (mulberry32). */
export function rng(seed: number): () => number {
  let s = Math.floor(seed) >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const copy = (r: MarketingRaster): MarketingRaster =>
  marketingRaster(r.width, r.height, new Float32Array(r.data));

/** Reads one pixel, clamped to the edge. */
export function px(r: MarketingRaster, x: number, y: number): Rgb {
  const cx = clamp(Math.round(x), 0, r.width - 1);
  const cy = clamp(Math.round(y), 0, r.height - 1);
  const i = (cy * r.width + cx) * 4;
  return [r.data[i] ?? 0, r.data[i + 1] ?? 0, r.data[i + 2] ?? 0];
}

/** Blends a colour into one pixel; off the picture it does nothing. */
export function paint(r: MarketingRaster, x: number, y: number, c: Rgb,
  a = 1): void {
  if (x < 0 || y < 0 || x >= r.width || y >= r.height || a <= 0) return;
  const i = (y * r.width + x) * 4;
  for (let k = 0; k < 3; k++) {
    r.data[i + k] = mix(r.data[i + k] ?? 0, c[k] ?? 0, Math.min(1, a));
  }
  r.data[i + 3] = 1;
}

export function fillRect(r: MarketingRaster, x0: number, y0: number,
  x1: number, y1: number, c: Rgb): void {
  const ax = Math.max(0, Math.round(x0)), bx = Math.min(r.width,
    Math.round(x1));
  const ay = Math.max(0, Math.round(y0)), by = Math.min(r.height,
    Math.round(y1));
  for (let y = ay; y < by; y++) {
    for (let x = ax; x < bx; x++) paint(r, x, y, c);
  }
}

/** Mean colour and luminance spread of a rectangle. */
export function stats(r: MarketingRaster, x0: number, y0: number,
  x1: number, y1: number): { mean: Rgb; spread: number } {
  const sum = [0, 0, 0];
  let n = 0, sq = 0, sl = 0;
  for (let y = Math.max(0, y0); y < Math.min(r.height, y1); y++) {
    for (let x = Math.max(0, x0); x < Math.min(r.width, x1); x++) {
      const c = px(r, x, y), l = luma(c);
      sum[0]! += c[0]; sum[1]! += c[1]; sum[2]! += c[2];
      sl += l; sq += l * l; n++;
    }
  }
  if (!n) return { mean: [0, 0, 0], spread: 0 };
  const ml = sl / n;
  return { mean: [sum[0]! / n, sum[1]! / n, sum[2]! / n],
    spread: Math.sqrt(Math.max(0, sq / n - ml * ml)) };
}

/** A soft round dot. */
export function disc(r: MarketingRaster, cx: number, cy: number,
  rad: number, c: Rgb): void {
  const reach = Math.ceil(rad + 1);
  for (let y = Math.floor(cy) - reach; y <= Math.floor(cy) + reach; y++) {
    for (let x = Math.floor(cx) - reach; x <= Math.floor(cx) + reach;
      x++) {
      const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
      paint(r, x, y, c, clamp(rad + 0.5 - d));
    }
  }
}

export function line(r: MarketingRaster, x0: number, y0: number,
  x1: number, y1: number, c: Rgb, w: number): void {
  const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    disc(r, mix(x0, x1, t), mix(y0, y1, t), w / 2, c);
  }
}

export function ring(r: MarketingRaster, cx: number, cy: number,
  rad: number, c: Rgb, w: number): void {
  const steps = Math.max(12, Math.ceil(2 * Math.PI * rad * 1.5));
  for (let i = 0; i < steps; i++) {
    const a = (i / steps) * Math.PI * 2;
    disc(r, cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, w / 2, c);
  }
}

/** A hollow rectangle with a border of `w` pixels inside the bounds. */
export function frame(r: MarketingRaster, x0: number, y0: number,
  x1: number, y1: number, c: Rgb, w: number): void {
  fillRect(r, x0, y0, x1, y0 + w, c);
  fillRect(r, x0, y1 - w, x1, y1, c);
  fillRect(r, x0, y0, x0 + w, y1, c);
  fillRect(r, x1 - w, y0, x1, y1, c);
}

export const svgOpen = (w: number, h: number, ground: string): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `
  + `viewBox="0 0 ${w} ${h}"><rect width="${w}" height="${h}" `
  + `fill="${ground}"/>`;
