// The screen and ink editor: two inks on plates laid through a block,
// dot or continuous screen, additive or opaque, with plate offset,
// echo copies and a fading streak blur. Serves the riso pages.
import { grain, glow, mapPixels, mixRgb } from '../fx';
import {
  areaMean, blurPlane, clamp, hash2, luma, type MarketingRaster, marketingClone,
  type Rgb, sample, smooth, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

function plateValue(c: Rgb, balance: number, which: 0 | 1): number {
  const l = luma(c);
  const warm = clamp(0.5 + (c[0] - c[2]) * 0.8);
  const a = smooth(0.12, 0.92, 1 - l);
  const b = smooth(0.2, 1, warm * (1 - l * 0.5) + (1 - l) * 0.25);
  const k = balance / 100;
  return clamp(which === 0 ? a * (1 - Math.max(0, k) * 0.2)
    : b * (0.6 + k * 0.4));
}

function cover(shape: string, v: number, u: number, w: number,
  gap: number): number {
  if (shape === 'Round dots') {
    return Math.hypot(u - 0.5, w - 0.5) < Math.sqrt(v) * 0.7 * (1 - gap)
      ? 1 : 0;
  }
  if (shape === 'Continuous') return v;
  const g = gap / 2;
  return u > g && u < 1 - g && w > g && w < 1 - g ? v : 0;
}

export const risoEngine: MarketingEngine = (src, p, t) => {
  const base = echo(fade(toned(src, p), p), p, t);
  const shape = p.str('screenShape');
  const size = Math.max(shape === 'Continuous' ? 1 : 3,
    Math.round(p.num('blockSize', 4) * (shape === 'Round dots' ? 2 : 1)));
  const strength = p.num('inkStrength', 1);
  if (strength <= 0.001) return { raster: base };
  const add = p.str('blending') === 'Additive glow';
  const inkA = p.col('inkA'), inkB = p.col('inkB'), ground = p.col('ground');
  const off = Math.round(p.num('plateOffset', 0) / 100 * size * 3);
  const bal = p.num('plateBalance', 0);
  const c = p.contrast(), b = p.brightness();
  const inv = p.on('invert');
  const pulse = p.on('animate')
    ? 1 + p.num('amount', 0) * 0.4 * Math.sin(t * p.num('speed', 1) * 2) : 1;
  const out = mapPixels(base, (x, y) => {
    const cx = Math.floor(x / size), cy = Math.floor(y / size);
    const u = (x - cx * size) / size, w = (y - cy * size) / size;
    const val = (px: number, which: 0 | 1): number => {
      const m = areaMean(base, px, cy * size, px + size, (cy + 1) * size);
      const l = clamp((luma(m) - 0.5) * (1 + c) + 0.5 + b);
      const adj: Rgb = [l, l, l];
      const v = plateValue(which ? m : adj, bal, which);
      return clamp((inv ? 1 - v : v) * strength * pulse);
    };
    const ka = cover(shape, val(cx * size, 0), u, w,
      p.num('blockGap', 0)) ;
    const kb = off + 1 > 0 ? cover(shape, val(cx * size + off, 1),
      u, w, p.num('blockGap', 0)) : 0;
    if (add) {
      return [clamp(ground[0] + inkA[0] * ka + inkB[0] * kb),
        clamp(ground[1] + inkA[1] * ka + inkB[1] * kb),
        clamp(ground[2] + inkA[2] * ka + inkB[2] * kb)];
    }
    const a = mixRgb(ground, inkA, ka);
    return mixRgb(a, mul(a, inkB), kb);
  });
  return { raster: grain(glow(out, 3, add ? 0.25 : 0), 0.1, 2) };
};

const mul = (a: Rgb, b: Rgb): Rgb => [a[0] * b[0] * 1.1, a[1] * b[1] * 1.1,
  a[2] * b[2] * 1.1];

const toned = (r: MarketingRaster, p: MarketingParams): MarketingRaster =>
  mapPixels(r, (_x, _y, c) => tone(c, p.contrast() * 0.5,
    p.brightness() * 0.5));

function echo(r: MarketingRaster, p: MarketingParams, t: number):
  MarketingRaster {
  const k = p.num('echoStrength', 0) / 200;
  if (k <= 0) return r;
  const copies = Math.round(p.num('copies', 3));
  const spread = p.num('echoSpread', 30) / 100 * r.width * 0.2;
  const tint = p.col('echoTint');
  return mapPixels(r, (x, y, c) => {
    let o: Rgb = c;
    for (let i = 1; i <= copies; i++) {
      const s = sample(r, x - spread * i, y - spread * i * 0.3
        + Math.sin(t + i) * 2);
      o = mixRgb(o, mixRgb(s, tint, 0.25), k * (1 - i / (copies + 1)));
    }
    return o;
  });
}

function fade(r: MarketingRaster, p: MarketingParams): MarketingRaster {
  const reach = p.num('blurReach', 0);
  if (reach <= 0) return r;
  const start = p.num('fadeStartsAt', 50) / 100;
  const out = marketingClone(r);
  const n = r.width * r.height;
  const planes = [0, 1, 2].map((k) => {
    const pl = new Float32Array(n);
    for (let i = 0; i < n; i++) pl[i] = r.data[i * 4 + k] ?? 0;
    return blurPlane(pl, r.width, r.height, reach * 0.4);
  });
  for (let y = 0; y < r.height; y++) {
    const f = smooth(start, 1, y / r.height)
      * (1 - p.num('streakVariation', 0) / 100 * 0.5 * hash2(y, 7, 3));
    for (let x = 0; x < r.width; x++) {
      const i = y * r.width + x;
      for (let k = 0; k < 3; k++) {
        out.data[i * 4 + k] = (r.data[i * 4 + k] ?? 0) * (1 - f)
          + (planes[k]?.[i] ?? 0) * f;
      }
    }
  }
  return out;
}
