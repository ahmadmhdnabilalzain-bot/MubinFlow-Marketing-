// Hand-made surfaces: oil paint with strokes that follow the form, and
// stained glass cut into irregular panes with lead.
import { glow, mapPixels, mixRgb, saturate } from '../fx';
import {
  areaMean, blurPlane, clamp, hash2, luma, lumaMap, marketingRaster,
  noise2, put, type Rgb, sample, smooth, sobel, tone,
} from '../raster';
import type { MarketingEngine } from './types';

export const oilEngine: MarketingEngine = (src0, p) => {
  const src = crop(src0, p.num('cropPosition', 0.3));
  const w = src.width, h = src.height;
  const base = Math.max(3, p.num('brushSize', 0.034) * w * 0.55);
  const passes = Math.round(p.num('passes', 3));
  const longer = p.num('strokeLength', 4.5);
  const follow = p.num('followTheForm', 0.75);
  const hand = p.num('handAngle', 60) * Math.PI / 180;
  const loose = p.num('looseHand', 0.4), seed = p.num('seed', 7);
  const detail = p.num('detail', 0.6);
  const lum = blurPlane(lumaMap(src), w, h, 4);
  const { gx, gy, mag } = sobel(lum, w, h);
  const bristle = p.num('bristleMarks', 0.6);
  const soft = marketingRaster(w, h, new Float32Array(src.data));
  let canvas = mapPixels(soft, (x, y) => areaMean(src, x - base * 2,
    y - base * 2, x + base * 2, y + base * 2));
  for (let pass = 0; pass < passes; pass++) {
    const k = 1.7 - (pass / Math.max(1, passes - 1)) * (0.9 + detail * 0.4);
    const wid = base * k, len = wid * longer * 0.55;
    const n = Math.round((w * h) / (wid * len) * 2.4);
    for (let i = 0; i < n; i++) {
      const cx = hash2(i, pass, seed) * w, cy = hash2(i, pass + 9, seed) * h;
      const j = Math.floor(cy) * w + Math.floor(cx);
      const flow = Math.atan2(gy[j] ?? 0, gx[j] ?? 0) + Math.PI / 2;
      const strong = smooth(0, 0.6, (mag[j] ?? 0) * 3);
      const a = hand + (flow - hand) * follow * (0.35 + 0.65 * strong)
        + (hash2(i, 3, seed + pass) - 0.5) * loose * 1.4;
      stroke(canvas, src, cx, cy, a,
        len * (0.7 + hash2(i, 4, seed)), wid, bristle);
    }
  }
  return { raster: finishOil(canvas, p) };
};

function stroke(out: ReturnType<typeof marketingRaster>,
  src: ReturnType<typeof marketingRaster>, cx: number, cy: number,
  a: number, len: number, wid: number, bristleK: number): void {
  const jit = 0.94 + 0.12 * hash2(Math.floor(cx), Math.floor(cy), 77);
  const s0 = areaMean(src, cx - wid / 2, cy - wid / 2, cx + wid / 2,
    cy + wid / 2);
  const dx = Math.cos(a), dy = Math.sin(a);
  for (let t = -len / 2; t <= len / 2; t += 1) {
    const along = 1 - Math.abs(t) / (len / 2);
    for (let q = -wid / 2; q <= wid / 2; q += 1) {
      const x = Math.round(cx + dx * t - dy * q);
      const y = Math.round(cy + dy * t + dx * q);
      const edge = 1 - Math.abs(q) / (wid / 2);
      const alpha = smooth(0, 0.35, edge) * smooth(0, 0.25, along);
      const rip = 1 + (noise2(q * 1.1, t * 0.12, 5) - 0.5) * bristleK * 0.35;
      if (alpha <= 0 || x < 0 || y < 0 || x >= out.width
        || y >= out.height) continue;
      const i = (y * out.width + x) * 4;
      for (let k = 0; k < 3; k++) {
        const v = clamp((s0[k] ?? 0) * jit * rip);
        out.data[i + k] = (out.data[i + k] ?? 0) * (1 - alpha) + v * alpha;
      }
    }
  }
}

function finishOil(r: ReturnType<typeof marketingRaster>,
  p: Parameters<MarketingEngine>[1]): ReturnType<typeof marketingRaster> {
  const w = r.width, h = r.height;
  const hl = blurPlane(lumaMap(r), w, h, 1);
  const { gx, gy } = sobel(hl, w, h);
  const ang = p.num('lightDirection', 135) * Math.PI / 180;
  const imp = p.num('impasto', 0.6), gloss = p.num('varnishGloss', 0.35);
  const weave = p.num('canvasWeave', 0.3), rich = p.num('colourRichness', 0.12);
  return mapPixels(r, (x, y, c) => {
    const i = y * w + x;
    const rel = ((gx[i] ?? 0) * Math.cos(ang) + (gy[i] ?? 0)
      * Math.sin(ang)) * imp * 0.9;
    const wv = ((x % 3 < 1 ? 0.03 : 0) + (y % 3 < 1 ? 0.03 : 0)) * weave;
    const spec = Math.max(0, rel) * gloss * 1.4;
    const t = tone(saturate(c, 1 + rich), p.contrast(), p.brightness());
    return [clamp(t[0] * (1 + rel * 0.5) - wv + spec),
      clamp(t[1] * (1 + rel * 0.5) - wv + spec),
      clamp(t[2] * (1 + rel * 0.5) - wv + spec)];
  });
}

export const stainedEngine: MarketingEngine = (src, p) => {
  const cell = p.num('cellSize', 108) * 0.55, irr = p.num('irregularity', 0.9);
  const lead = p.num('leadWidth', 5.6) * 0.4, sat = p.num('saturation', 1.1);
  const back = p.num('backlight', 0.1), tex = p.num('glassTexture', 0.03);
  const seed = p.num('seed', 31), leadCol = p.col('leadColour');
  const glowK = p.num('sheenAndGlow', 0.6);
  const pt = (i: number, j: number): [number, number] => [
    (i + 0.5 + (hash2(i, j, seed) - 0.5) * irr) * cell,
    (j + 0.5 + (hash2(j, i, seed + 1) - 0.5) * irr) * cell];
  const out = mapPixels(src, (x, y) => {
    const ci = Math.floor(x / cell), cj = Math.floor(y / cell);
    let d1 = 1e9, d2 = 1e9, bi = 0, bj = 0;
    for (let j = -2; j <= 2; j++) {
      for (let i = -2; i <= 2; i++) {
        const [px, py] = pt(ci + i, cj + j);
        const d = Math.hypot(x - px, y - py);
        if (d < d1) { d2 = d1; d1 = d; bi = ci + i; bj = cj + j; }
        else if (d < d2) d2 = d;
      }
    }
    const [cx, cy] = pt(bi, bj);
    const lift = (z: Rgb): Rgb => [z[0] ** 0.75 * 1.2, z[1] ** 0.75 * 1.2,
      z[2] ** 0.75 * 1.2];
    const c = saturate(lift(tone(areaMean(src, cx - cell / 2, cy - cell / 2,
      cx + cell / 2, cy + cell / 2), 0.2, 0)), sat);
    const fall = 1 - smooth(0, cell, d1) * (0.1 + p.num('paneLightFalloff',
      0.5) * 0.7);
    const vein = p.num('detailDensity', 0) * p.num('paneDetail', 0)
      * (noise2(x / 6, y / 6, seed) - 0.5) * 0.5;
    const n = (noise2(x / 3, y / 3, 4) - 0.5) * tex * 2;
    const g: Rgb = [clamp(c[0] * fall + n + vein + back * 0.2),
      clamp(c[1] * fall + n + vein + back * 0.2),
      clamp(c[2] * fall + n + vein + back * 0.2)];
    const edge = d2 - d1;
    return mixRgb(g, leadCol, 1 - smooth(lead * 0.6, lead * 1.1, edge));
  });
  void luma;
  return { raster: glow(out, 4, glowK * 0.25) };
};

/** A 86% window of the picture; the position slides it sideways. */
function crop(r: ReturnType<typeof marketingRaster>, pos: number):
  ReturnType<typeof marketingRaster> {
  const k = 0.86, off = pos * (1 - k) * r.width;
  return mapPixels(r, (x, y) => sample(r, off + x * k, y * k
    + (1 - k) * r.height / 2));
}
