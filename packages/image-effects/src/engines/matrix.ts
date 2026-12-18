// Cell-built looks: terminal marks and LED boards, the bloom mosaic,
// pixel art, contour maps, contour type and drifting ink lines.
import { glow, mapPixels, mixRgb, scanlines } from '../fx';
import { marketingGlyphAt } from '../font';
import {
  areaMean, blurPlane, clamp, hash2, luma, lumaMap, noise2, type Rgb,
  sample, smooth, sobel, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

const MARKS = ' .:-=+*#%@';

function cellMean(src: Parameters<MarketingEngine>[0], x: number, y: number,
  cw: number, ch: number): { l: number; col: Rgb; cx: number; cy: number;
    u: number; v: number } {
  const cx = Math.floor(x / cw), cy = Math.floor(y / ch);
  const col = areaMean(src, cx * cw, cy * ch, (cx + 1) * cw, (cy + 1) * ch);
  return { l: luma(col), col, cx, cy, u: (x - cx * cw) / cw,
    v: (y - cy * ch) / ch };
}

export const matrixEngine: MarketingEngine = (src, p, t) => {
  const cw = p.num('cellSize', 10), ch = cw * 1.75;
  const style = p.str('matrixStyle'), weight = p.num('markWeight', 34) / 40;
  const ink = p.col('ink'), bg = p.col('background');
  const rain = p.num('rain', 0) / 100, inv = p.on('invert');
  const out = mapPixels(src, (x, y) => {
    const m = cellMean(src, x, y, cw, style === 'Jumbotron' ? cw : ch);
    const [c, b] = [p.contrast(), p.brightness()];
    let l = clamp((m.l - 0.5) * (1 + c) + 0.5 + b);
    if (inv) l = 1 - l;
    const streak = rain * Math.max(0, 1 - (((m.cy * 0.37 + t * 1.5
      + hash2(m.cx, 1, 1)) % 1) * 3));
    l = clamp(l + streak * 0.6);
    if (style === 'Jumbotron') {
      const r = Math.hypot(m.u - 0.5, m.v - 0.5);
      const k = (1 - smooth(0.2 + 0.28 * l * weight, 0.5, r)) * l ** 0.7;
      return mixRgb(bg, ink, clamp(k * 1.2));
    }
    const chr = MARKS[Math.min(MARKS.length - 1,
      Math.floor(l * MARKS.length))] ?? ' ';
    return mixRgb(bg, ink, marketingGlyphAt(chr, m.u, m.v) * (0.5 + weight));
  });
  return { raster: glow(scanlines(out, p.num('scanlines', 0) / 100), 3, 0.2) };
};

export const bloomMosaicEngine: MarketingEngine = (src, p, t) => {
  const cw = p.num('cellSize', 16), ch = p.str('renderMode') === 'characters'
    ? cw * 1.75 : cw;
  const mode = p.str('renderMode'), cover = p.num('coverage', 100) / 100;
  const speed = p.num('speed', 1), mot = p.num('motionIntensity', 60) / 100;
  const bgOp = p.num('backgroundOpacity', 90) / 100;
  const bgMode = p.str('bgMode');
  const bg = bgMode === 'blurred' ? blurred(src) : src;
  const out = mapPixels(src, (x, y, orig) => {
    const m = cellMean(src, x, y, cw, ch);
    const wob = p.on('animate') ? Math.sin(t * speed * 2 + m.cx * 0.3
      + m.cy * 0.2) * mot * 0.25 : 0;
    const l = clamp((m.l - 0.5) * (p.num('contrast', 115) / 100) + 0.5
      + p.num('brightness', 12) / 100 + wob);
    let k = 0;
    if (mode === 'characters') {
      const chr = MARKS[Math.min(MARKS.length - 1,
        Math.floor(l * MARKS.length))] ?? ' ';
      k = marketingGlyphAt(chr, m.u, m.v);
    } else if (mode === 'dither') {
      k = l > ((m.cx % 4) * 4 + (m.cy % 4) + 0.5) / 16 ? 1 : 0;
    } else k = Math.min(m.u, 1 - m.u, m.v, 1 - m.v) > 0.08 ? 1 : 0;
    k *= hash2(m.cx, m.cy, 3) < cover ? 1 : 0;
    const base = sample(bg, x, y);
    const bgc = mixRgb([0.02, 0.02, 0.03], bgMode === 'none' ? [0, 0, 0]
      : base, bgMode === 'none' ? 0 : bgOp * 0.5);
    void orig;
    return mixRgb(bgc, m.col, k * (mode === 'mosaic' ? 1 : l * 1.2));
  });
  const bloom = glow(out, 6, p.num('bloom', 25) / 100);
  const v = p.num('vignette', 38) / 100;
  return { raster: mapPixels(bloom, (x, y, c) => {
    const d = Math.hypot((x / src.width - 0.5) * 2, (y / src.height - 0.5) * 2);
    const k = 1 - v * d * d * 0.5;
    return [c[0] * k, c[1] * k, c[2] * k];
  }) };
};

function blurred(src: Parameters<MarketingEngine>[0]):
  Parameters<MarketingEngine>[0] {
  const n = src.width * src.height;
  const out = new Float32Array(src.data);
  for (let k = 0; k < 3; k++) {
    const pl = new Float32Array(n);
    for (let i = 0; i < n; i++) pl[i] = src.data[i * 4 + k] ?? 0;
    const b = blurPlane(pl, src.width, src.height, 12);
    for (let i = 0; i < n; i++) out[i * 4 + k] = b[i] ?? 0;
  }
  return { width: src.width, height: src.height, data: out };
}

export const pixelArtEngine: MarketingEngine = (src, p) => {
  const cell = Math.max(2, Math.round(p.num('cellSize', 4)));
  const follow = p.num('followPhotoColors', 0.85);
  const pal = ['color1', 'color2', 'color3', 'color4', 'color5', 'color6']
    .map((k) => p.col(k));
  const paper = p.col('paperColor');
  const inv = p.on('invert');
  const flags = ['dots', 'diagonal', 'checker', 'halftone', 'solid']
    .filter((k) => p.on(k));
  return { raster: mapPixels(src, (x, y) => {
    const m = cellMean(src, x, y, cell, cell);
    const near = pal.reduce((best, c) => (dist(c, m.col) < dist(best, m.col)
      ? c : best), pal[0] ?? paper);
    const col = mixRgb(near, m.col, follow);
    const l = inv ? 1 - m.l : m.l;
    let k = 1;
    if (flags.includes('dots')) {
      k = Math.hypot(m.u - 0.5, m.v - 0.5) < 0.5 ? 1 : 0;
    }
    if (flags.includes('diagonal')) k *= (m.u + m.v) % 0.5 < 0.3 ? 1 : 0;
    if (flags.includes('checker')) k *= (m.cx + m.cy) % 2 ? 1 : 0.55;
    if (flags.includes('halftone')) {
      k *= Math.hypot(m.u - 0.5, m.v - 0.5) < Math.sqrt(1 - l) * 0.7 ? 1 : 0;
    }
    return mixRgb(paper, col, k);
  }) };
};

const dist = (a: Rgb, b: Rgb): number => Math.hypot(a[0] - b[0], a[1] - b[1],
  a[2] - b[2]);

const GLYPHS: Record<string, string> = { binary: '01', arrows: '<^>v',
  symbols: '+x*#', mixed: '01<^>v+x' };

export const contourEngine: MarketingEngine = (src, p) => {
  const w = src.width, h = src.height;
  const type = p.slug === 'contour-type-default-look';
  const lum = blurPlane(lumaMap(src), w, h, type ? 1
    : Math.round(30 / Math.max(2, p.num('detail', 6))) + 3);
  const bands = p.num('lineBands', 7);
  const fg = p.col('foreground'), bg = p.col('background');
  const hero = p.col('heroInk');
  const { gx, gy, mag } = sobel(lum, w, h);
  const cell = Math.round(p.num('cellSize', p.num('detail', 8) * 2));
  const thr = 0.05 + p.num('edgeThreshold', 0.1) * 0.5;
  const set = GLYPHS[p.str('glyphSet')] ?? '01';
  const glowK = p.num('glow', 0.5);
  const out = mapPixels(src, (x, y) => {
    const i = y * w + x, l = lum[i] ?? 0;
    if (type) return typeCell(x, y, cell, gx, gy, mag, w, thr, fg, bg,
      p.num('lineGlyphs', 0));
    const v = l * bands * 3, f = v - Math.floor(v), band = Math.floor(v);
    const d = Math.min(f, 1 - f);
    const major = band % 3 === 0 ? 1 : 0.45;
    const line = (1 - smooth(0.02, 0.07, d)) * major;
    const tag = hash2(Math.floor(x / 23), Math.floor(y / 31), 5) < 0.035
      && (x % 23) < 9 && (y % 31) < 5;
    const ch = set[(Math.floor(x / 23) + band) % set.length] ?? '0';
    const g = tag ? marketingGlyphAt(ch, (x % 23) / 9, (y % 31) / 5) : 0;
    const dot = hash2(Math.floor(x / 5), Math.floor(y / 5), 9) < 0.0012
      ? 1 : 0;
    const col = mixRgb(bg, fg, line * 0.55);
    return mixRgb(mixRgb(col, hero, dot), fg, tag ? 0.25 + g * 0.7 : 0);
  });
  return { raster: glow(out, 3, glowK * 0.25) };
};

function typeCell(x: number, y: number, cell: number, gx: Float32Array,
  gy: Float32Array, mag: Float32Array, w: number, thr: number, fg: Rgb,
  bg: Rgb, variety: number): Rgb {
  const ch = cell * 1.75;
  const cx = Math.floor(x / cell), cy = Math.floor(y / ch);
  const i = Math.floor((cy + 0.5) * ch) * w + Math.floor((cx + 0.5) * cell);
  if ((mag[i] ?? 0) / 4 < thr) return bg;
  const a = Math.atan2(gy[i] ?? 0, gx[i] ?? 0) + Math.PI / 2;
  const q = ((Math.round(a / (Math.PI / 4)) % 4) + 4) % 4;
  const chr = ['-', '\\', '|', '/'][q] ?? '|';
  const letter = String.fromCharCode(97 + Math.floor(hash2(cx, cy, 6) * 26));
  const chr2 = hash2(cx, cy, 5) < variety ? letter : chr;
  return mixRgb(bg, fg, marketingGlyphAt(chr2, (x % cell) / cell,
    (y % ch) / ch));
}

export const driftEngine: MarketingEngine = (src, p, t) => {
  const space = p.num('lineSpacing', 42) * 0.35, dot = p.num('dotSize', 1.4);
  const zig = p.num('zigzag', 3), catchK = p.num('catch', 85) / 100;
  const conc = p.num('concentration', 100) / 100;
  const tint = p.num('colorTint', 90) / 100;
  const speed = p.num('driftSpeed', 65) / 100;
  const fg = p.col('foreground'), bg = p.col('background');
  return { raster: mapPixels(src, (x, y) => {
    const flip = p.on('flipDrift') ? -1 : 1;
    const phase = (p.on('animate') ? t * speed * 20 : 0) * flip;
    const wob = Math.sin((x + phase) / 14) * zig * 0.4
      + (noise2(x / 80, y / 80, 2) - 0.5) * zig * 4;
    const row = Math.floor((y + wob) / space);
    const d = Math.abs(((y + wob) / space) - row - 0.5) * space;
    const c = sample(src, x, (row + 0.5) * space);
    const l = clamp((luma(c) - 0.5) * (1 + p.contrast()) + 0.5
      + p.brightness());
    const wt = (1 - l) ** (1 / Math.max(0.2, catchK)) * conc * space * 0.5
      * Math.min(2, dot * 0.7);
    const k = 1 - smooth(wt - 0.8, wt + 0.8, d);
    const keep = 1 - p.num('backgroundRemoval', 0) / 100
      * (1 - smooth(0.15, 0.5, luma(c)));
    return mixRgb(bg, mixRgb(fg, c, tint * 0.6), clamp(k * keep));
  }) };
};

void tone;
