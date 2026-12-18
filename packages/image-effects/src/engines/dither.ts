// The dither and type editor: ordered and diffused dithering, a type
// layer set in shadows or highlights (printed, scrolling or scaled by
// tone), star flares on the brightest points, and mono, multi,
// original, tinted or toned colour. Serves the seventeen dither pages.
import { mapPixels, mixRgb } from '../fx';
import { marketingGlyphAt } from '../font';
import {
  areaMean, clamp, hash2, luma, type MarketingRaster, marketingRaster,
  put, resize, type Rgb,
} from '../raster';
import type { MarketingEngine } from './types';

const BAYER2 = [[0, 2], [3, 1]];
const BAYER4 = [[0, 8, 2, 10], [12, 4, 14, 6], [3, 11, 1, 9],
  [15, 7, 13, 5]];
const bayerN = (n: number): number[][] => {
  if (n === 2) return BAYER2;
  const h = bayerN(n / 2), m = n / 2;
  return Array.from({ length: n }, (_, y) => Array.from({ length: n },
    (_x, x) => 4 * (h[y % m]?.[x % m] ?? 0)
      + (BAYER2[Math.floor(y / m)]?.[Math.floor(x / m)] ?? 0)));
};

const KERNELS: Record<string, [number, number, number][]> = {
  floyd: [[1, 0, 7 / 16], [-1, 1, 3 / 16], [0, 1, 5 / 16], [1, 1, 1 / 16]],
  atkinson: [[1, 0, 1 / 8], [2, 0, 1 / 8], [-1, 1, 1 / 8], [0, 1, 1 / 8],
    [1, 1, 1 / 8], [0, 2, 1 / 8]],
  sierra: [[1, 0, 0.25], [2, 0, 0.125], [-1, 1, 0.125], [0, 1, 0.25],
    [1, 1, 0.125]],
};

const quant = (v: number, n: number): number =>
  Math.round(clamp(v) * (n - 1)) / (n - 1);

/** One plane dithered to `levels` levels by the named style. */
export function ditherPlane(plane: Float32Array, w: number, h: number,
  style: string, levels: number, seed: number): Float32Array {
  const out = new Float32Array(plane);
  const kern = KERNELS[style];
  if (kern) {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const old = out[y * w + x] ?? 0, q = quant(old, levels);
        out[y * w + x] = q;
        for (const [dx, dy, k] of kern) {
          const j = (y + dy) * w + x + dx;
          if (x + dx >= 0 && x + dx < w && y + dy < h) {
            out[j] = (out[j] ?? 0) + (old - q) * k;
          }
        }
      }
    }
    return out;
  }
  const m = /^bayer(\d)$/.exec(style);
  const mat = m ? bayerN(Number(m[1])) : null;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const t = threshold(style, mat, x, y, seed);
      const v = (out[y * w + x] ?? 0) * (levels - 1);
      const f = Math.floor(v);
      out[y * w + x] = (f + (v - f > t ? 1 : 0)) / (levels - 1);
    }
  }
  return out;
}

function threshold(style: string, mat: number[][] | null, x: number,
  y: number, seed: number): number {
  if (mat) {
    const n = mat.length;
    return ((mat[y % n]?.[x % n] ?? 0) + 0.5) / (n * n);
  }
  if (style === 'random') return hash2(x, y, seed);
  if (style === 'gradient') {
    return (52.9829189 * ((0.06711056 * x + 0.00583715 * y) % 1)) % 1;
  }
  const d = Math.hypot((x % 6) - 2.5, (y % 6) - 2.5) / 3.6;
  return clamp(d);
}

const STYLES: Record<string, string> = { 'Bayer 2x2': 'bayer2',
  'Bayer 4x4': 'bayer4', 'Bayer 8x8': 'bayer8', 'Floyd-Steinberg': 'floyd',
  Atkinson: 'atkinson', Sierra: 'sierra', Random: 'random',
  'Interleaved noise': 'gradient', Halftone: 'halftone' };
export const MARKETING_DITHER_STYLES = Object.keys(STYLES);

function dithered(src: MarketingRaster, p: Parameters<MarketingEngine>[1],
  px: number): MarketingRaster {
  const w = Math.max(1, Math.floor(src.width / px));
  const h = Math.max(1, Math.floor(src.height / px));
  const small = resize(src, w, h);
  const style = STYLES[p.str('ditherStyle')] ?? 'bayer4';
  const levels = Math.round(p.num('screenLevels', 4));
  const mode = p.str('colorMode');
  const planes = [0, 1, 2].map((k) => {
    const pl = new Float32Array(w * h);
    for (let i = 0; i < pl.length; i++) {
      pl[i] = mode === 'Multi' ? (small.data[i * 4 + k] ?? 0)
        : luma([small.data[i * 4] ?? 0, small.data[i * 4 + 1] ?? 0,
          small.data[i * 4 + 2] ?? 0]);
    }
    return mode === 'Multi' || k === 0
      ? ditherPlane(pl, w, h, style, levels, 5 + k) : pl;
  });
  const out = marketingRaster(w, h);
  for (let i = 0; i < w * h; i++) {
    const l = planes[0]?.[i] ?? 0;
    const c: Rgb = mode === 'Multi'
      ? [l, planes[1]?.[i] ?? 0, planes[2]?.[i] ?? 0]
      : tint(mode, l, p, [small.data[i * 4] ?? 0,
        small.data[i * 4 + 1] ?? 0, small.data[i * 4 + 2] ?? 0]);
    put(out, i % w, Math.floor(i / w), c);
  }
  return out;
}

function tint(mode: string, l: number, p: Parameters<MarketingEngine>[1],
  orig: Rgb): Rgb {
  const fg = p.col('foreground'), bg = p.col('background');
  if (mode === 'Original') {
    return [orig[0] * l * 1.3, orig[1] * l * 1.3, orig[2] * l * 1.3]
      .map((v) => clamp(v)) as unknown as Rgb;
  }
  if (mode === 'Toned') {
    const mid = p.col('midtoneToned');
    return l < 0.5 ? mixRgb(bg, mid, l * 2) : mixRgb(mid, fg, l * 2 - 1);
  }
  return mixRgb(bg, fg, l);
}

export const ditherEngine: MarketingEngine = (src, p, t) => {
  const px = Math.round(p.num('ditherPixelSize', 2));
  const small = dithered(src, p, px);
  let out = mapPixels(src, (x, y) => {
    const c = small.data;
    const i = (Math.min(small.height - 1, Math.floor(y / px))
      * small.width + Math.min(small.width - 1, Math.floor(x / px))) * 4;
    return [c[i] ?? 0, c[i + 1] ?? 0, c[i + 2] ?? 0];
  });
  const words = p.text('text');
  if (words !== '') out = typeLayer(out, src, p, words, t);
  return { raster: flares(out, p.num('starFlares', 0)) };
};

function typeLayer(out: MarketingRaster, src: MarketingRaster,
  p: Parameters<MarketingEngine>[1], words: string, t: number):
  MarketingRaster {
  const cell = Math.round(p.num('cellSize', 14));
  const style = p.str('typeStyle'), split = p.str('splitMode');
  const fg = p.col('foreground'), bg = p.col('background');
  const cols = Math.ceil(src.width / cell);
  return mapPixels(out, (x, y, c) => {
    const cx = Math.floor(x / cell), cy = Math.floor(y / (cell * 1.6));
    const shift = style === 'Marquee' ? Math.floor(t * 3 * (cy % 2 ? -1 : 1))
      : 0;
    const mean = luma(areaMean(src, cx * cell, cy * cell * 1.6,
      (cx + 1) * cell, (cy + 1) * cell * 1.6));
    const shadow = split === 'Text in highlights' ? mean > 0.5
      : split === 'Text in shadows' ? mean < 0.5 : true;
    if (!shadow) return c;
    const ch = words[(((cx + shift + cy * 3) % words.length)
      + words.length) % words.length] ?? ' ';
    const size = style === 'Scaled' ? 0.45 + 0.55 * (1 - mean) : 1;
    const u = ((x % cell) / cell - (1 - size) / 2) / size;
    const v = (((y % Math.round(cell * 1.6)) / (cell * 1.6)) - (1 - size)
      / 2) / size;
    if (u < 0 || u > 1 || v < 0 || v > 1 || cols === 0) return c;
    const lighter = luma(fg) > luma(bg) ? fg : bg;
    const darker = lighter === fg ? bg : fg;
    return mixRgb(c, luma(c) > 0.5 ? darker : lighter,
      marketingGlyphAt(ch, u, v));
  });
}

function flares(r: MarketingRaster, amount: number): MarketingRaster {
  if (amount <= 0) return r;
  const out = mapPixels(r, (_x, _y, c) => c);
  const step = 14;
  for (let y = 0; y < r.height; y += step) {
    for (let x = 0; x < r.width; x += step) {
      const c = areaMean(r, x, y, x + step, y + step);
      if (luma(c) < 0.85) continue;
      const len = Math.round(step * (1 + amount * 3));
      for (let k = -len; k <= len; k++) {
        const f = 1 - Math.abs(k) / len;
        put(out, x + k, y, mixRgb(c, [1, 1, 1], f));
        put(out, x, y + k, mixRgb(c, [1, 1, 1], f));
      }
    }
  }
  return out;
}
