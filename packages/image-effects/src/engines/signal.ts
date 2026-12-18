// The signal editor: pixel sort, slit scan and worn-tape tracking.
import { mapPixels } from '../fx';
import {
  at, blurPlane, clamp, hash2, luma, lumaMap, marketingClone,
  type MarketingRaster, noise2, rng, sample,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

const hueOf = (c: readonly [number, number, number]): number =>
  Math.atan2(Math.sqrt(3) * (c[1] - c[2]), 2 * c[0] - c[1] - c[2]);

function pixelSort(src: MarketingRaster, p: MarketingParams):
  MarketingRaster {
  const out = marketingClone(src);
  const w = src.width, h = src.height;
  const rows = p.str('axis') !== 'Columns';
  const thr = p.num('brightnessThreshold', 0.3);
  const maxSpan = p.num('maximumSpan', 400);
  const cover = p.num('sortCoverage', 0.6), jit = p.num('spanJitter', 0.1);
  const byHue = p.str('sortBy') === 'Hue';
  const desc = p.str('direction') === 'Descending';
  const rand = rng(11);
  const lines = rows ? h : w, len = rows ? w : h;
  for (let l = 0; l < lines; l++) {
    if (rand() > cover) continue;
    let s = 0;
    while (s < len) {
      const get = (i: number) => (rows ? at(src, i, l) : at(src, l, i));
      while (s < len && luma(get(s)) < thr) s++;
      let e = s;
      const cap = maxSpan * (1 - jit + rand() * jit * 2);
      while (e < len && luma(get(e)) >= thr && e - s < cap) e++;
      const span = Array.from({ length: e - s }, (_, k) => get(s + k));
      span.sort((a, b) => (byHue ? hueOf(a) - hueOf(b)
        : luma(a) - luma(b)) * (desc ? -1 : 1));
      span.forEach((c, k) => {
        const x = rows ? s + k : l, y = rows ? l : s + k;
        const i = (y * w + x) * 4;
        out.data[i] = c[0]; out.data[i + 1] = c[1]; out.data[i + 2] = c[2];
      });
      s = e + 1;
    }
  }
  return out;
}

function slitScan(src: MarketingRaster, p: MarketingParams):
  MarketingRaster {
  const rows = p.str('axis') !== 'Columns';
  const pos = p.num('slitPosition', 0.48), disp = p.num('displacement', 0.13);
  const stretch = p.num('stretch', 0.7), clear = p.num('clearStart', 0.34);
  const len = rows ? src.width : src.height;
  return mapPixels(src, (x, y) => {
    const a = rows ? x / src.width : y / src.height;
    const k = clamp((a - clear) / (1 - clear));
    const slit = pos * len;
    const t = rows ? x : y;
    const f = 1 - k * stretch * 0.96;
    const wave = (noise2((rows ? y : x) / 55, k * 2, 5) - 0.5) * k * disp
      * len * 1.2;
    const srcT = slit + (t - slit) * f + wave;
    return rows ? sample(src, srcT, y) : sample(src, x, srcT);
  });
}

function vhs(src: MarketingRaster, p: MarketingParams, t: number):
  MarketingRaster {
  const off = p.num('chromaOffset', 14), bands = p.num('trackingBands', 0.5);
  const jit = p.num('lineJitter', 16), noise = p.num('noise', 0.09);
  const bleed = Math.round(p.num('colourBleed', 5));
  const stripes = p.num('trackingStripes', 0.9);
  const gain = p.num('cyanScanlineGain', 0.8);
  const seed = p.num('noiseSeed', 37);
  const blurred = marketingClone(src);
  const n = src.width * src.height;
  for (let k = 0; k < 3; k++) {
    const pl = new Float32Array(n);
    for (let i = 0; i < n; i++) pl[i] = src.data[i * 4 + k] ?? 0;
    const b = blurPlane(pl, src.width, src.height, k === 0 ? bleed : 0);
    for (let i = 0; i < n; i++) blurred.data[i * 4 + k] = b[i] ?? 0;
  }
  return mapPixels(blurred, (x, y) => {
    const band = noise2(y / (20 + 60 * (1 - bands)), t * 0.3, seed);
    const tear = band > 1 - bands * 0.5 ? (band - (1 - bands * 0.5))
      * jit * 6 : 0;
    const sh = (hash2(y, 1, seed) - 0.5) * jit * 0.2 + tear;
    const r = sample(blurred, x + sh + off * 0.5, y)[0];
    const g = sample(blurred, x + sh, y)[1];
    const bl = sample(blurred, x + sh - off * 0.5, y)[2];
    const scan = y % 2 === 0 ? 1 : 1 - 0.22 * gain;
    const stripe = tear > 0 ? 1 + stripes * 0.5 * hash2(x, y, 3) : 1;
    const nz = (hash2(x, y, seed + Math.floor(t * 8)) - 0.5) * noise * 2;
    return [clamp(r * scan * stripe + nz), clamp(g * scan * stripe + nz),
      clamp(bl * scan * stripe * (1 + 0.05 * gain) + nz)];
  });
}

export const signalEngine: MarketingEngine = (src, p, t) => {
  const mode = p.str('mode');
  const raster = mode === 'Slit Scan' ? slitScan(src, p)
    : mode === 'VHS Tracking' ? vhs(src, p, t) : pixelSort(src, p);
  return { raster };
};
