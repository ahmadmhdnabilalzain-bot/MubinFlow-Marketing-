// The lens editor: anaglyph stereo, chroma shift and light leaks, one
// control sheet with three modes (the preset sets which).
import { glow, grain, mapPixels, mixRgb, saturate, scanlines } from '../fx';
import {
  blurPlane, clamp, hash2, lumaMap, type MarketingRaster, noise2, type Rgb,
  sample,
  smooth, sobel, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

const anaglyph = (src: MarketingRaster, p: MarketingParams):
  MarketingRaster => {
  const w = src.width, h = src.height;
  const lum = blurPlane(lumaMap(src), w, h, 3);
  const edge = sobel(lum, w, h).mag;
  const sep = p.num('separation', 40) / 8;
  const focus = p.num('focusDepth', 0.9);
  const lf = p.num('lightComesForward', -0.4);
  const df = p.num('detailComesForward', 0.7);
  return mapPixels(src, (x, y) => {
    const i = y * w + x;
    const depth = clamp(0.5 + (lum[i] ?? 0) * lf * 0.8
      + (edge[i] ?? 0) * df * 0.6 - (focus - 0.5) * 0.3);
    const d = (depth - 0.5) * sep * 2;
    const l = sample(src, x - d, y), r = sample(src, x + d, y);
    const gray = (c: Rgb): number =>
      0.3 * c[0] + 0.59 * c[1] + 0.11 * c[2];
    const mixc: [number, number, number] = [
      gray(l) * 0.4 + l[0] * 0.6, r[1], r[2]];
    return saturate(mixc, 0.6 + p.num('saturation', 0.15));
  });
};

const chroma = (src: MarketingRaster, p: MarketingParams, t: number):
  MarketingRaster => {
  const sep = p.num('separation', 40) / 3;
  const ang = p.num('splitAngle', 14) * Math.PI / 180;
  const fall = p.num('lensFalloff', 0.3);
  const drift = p.num('scanlineDrift', 0.3);
  const lead = p.col('leadingFringe'), trail = p.col('trailingFringe');
  return mapPixels(src, (x, y) => {
    const dx = (x - src.width / 2) / src.width;
    const dy = (y - src.height / 2) / src.height;
    const k = 1 - fall + fall * Math.hypot(dx, dy) * 3;
    const wob = Math.sin(y * 0.15 + t * 3) * drift * 3;
    const ox = Math.cos(ang) * sep * k + wob, oy = Math.sin(ang) * sep * k;
    const a = sample(src, x + ox, y + oy), b = sample(src, x - ox, y - oy);
    const c = sample(src, x, y);
    const base = mixRgb(c, [a[0], c[1], b[2]], 0.9);
    return mixRgb(base, [base[0] * lead[0] + base[1] * trail[0] * 0.25,
      base[1] * 0.9 + base[1] * trail[1] * 0.2,
      base[2] * trail[2] + base[0] * lead[2] * 0.2], 0.25);
  });
};

const leak = (src: MarketingRaster, p: MarketingParams): MarketingRaster => {
  const pos = p.num('leakPosition', 0.2), wid = p.num('leakWidth', 0.34);
  const str = p.num('leakStrength', 1.5), warm = p.num('leakWarmth', 0.8);
  const tilt = Math.tan(p.num('leakTilt', 0) * Math.PI / 180);
  const streaks = p.num('brightStreaks', 0.6);
  const faded = p.num('fadedBlacks', 0.4);
  const seed = p.num('seed', 17);
  return mapPixels(src, (x, y, c) => {
    const u = (x + y * tilt) / src.width;
    const band = 1 - smooth(0, wid, Math.abs(u - pos));
    const core = band ** 2;
    const streak = streaks * (noise2(y / 3, u * 8, seed) - 0.5) * band * 0.6;
    const hot = mixRgb([1, 0.35 + 0.4 * (1 - warm), 0.1],
      [1, 0.85, 0.55], core);
    const add = (band * 0.6 + core * 0.7 + streak) * str * 0.5;
    const out: [number, number, number] = [c[0] + hot[0] * add,
      c[1] + hot[1] * add, c[2] + hot[2] * add * 0.6];
    return [Math.max(faded * 0.3, clamp(out[0])), Math.max(faded * 0.26,
      clamp(out[1])), Math.max(faded * 0.32, clamp(out[2]))];
  });
};

export const lensEngine: MarketingEngine = (src, p, t) => {
  const mode = p.str('mode');
  const toned = mapPixels(src, (_x, _y, c) =>
    tone(c, p.contrast(), p.brightness()));
  let out = mode === 'Anaglyph' ? anaglyph(toned, p)
    : mode === 'Light Leak' ? leak(toned, p) : chroma(toned, p, t);
  if (mode !== 'Anaglyph') {
    out = mapPixels(out, (_x, _y, c) => saturate(c, p.num('saturation', 1)));
  }
  const g = p.num('grain', 0);
  if (mode === 'Chroma Shift') out = scanlines(out, p.num('scanlines', 0));
  out = glow(grain(out, g, p.num('seed', 3)), 4, mode === 'Light Leak'
    ? 0.18 : 0);
  void hash2;
  return { raster: out };
};
