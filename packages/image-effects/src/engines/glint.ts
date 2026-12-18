// The glint editor: a light field laid over the picture (facets, dust,
// veil, frost, weave, shards, fibre, strands, moire, type) and coloured
// through a spectrum. Serves the ten glint pages.
import { glow, hue, mixRgb, saturate } from '../fx';
import { marketingGlyphAt } from '../font';
import {
  clamp, hash2, luma, marketingRaster, mix, noise2, put,
  type Rgb, sample, smooth,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

interface Glint {
  density: number; falloff: number; intensity: number; size: number;
  pitch: number; angle: number; sheen: number; scatter: number;
  hue: number; spread: number; sat: number; glow: number;
  grain: number; rate: number; glyph: number; liquid: number;
  blend: number;
}

const read = (p: MarketingParams): Glint => ({
  density: p.pick(['density', 'crystalDensity', 'shardDensity',
    'prismaticDust', 'strandCount', 'columnCount', 'threadCount',
    'glyphDensity'], 60) / 100,
  falloff: p.pick(['highlightFalloff', 'frostEdgeSoftness',
    'highlightSharpness', 'lightFalloff', 'shadowFalloff'], 1.5),
  intensity: p.pick(['intensity', 'textureStrength', 'lightIntensity',
    'silverLight'], 90) / 100,
  size: p.pick(['grain', 'bubbleSize', 'threadThickness', 'shardSize',
    'dustSize', 'strandWidth', 'crescentSize', 'foldScale'], 2),
  pitch: p.pick(['pitch', 'crystalWidth', 'weaveRatio', 'featherSpacing',
    'fiberSpacing', 'wiggleScale', 'rowSpacing'], 12),
  angle: p.pick(['angle', 'weaveAngle', 'patternAngle'], 90) * Math.PI / 180,
  sheen: p.pick(['sheen', 'metallicSheen', 'pearlVeil', 'frostCoverage',
    'softFocus'], 40) / 100,
  scatter: p.pick(['scatter', 'crystalScatter', 'flowCurvature',
    'fiberIrregularity', 'wiggle', 'foldCurvature', 'foldDepth',
    'contourFlow', 'liquidDistortion'], 30) / 100,
  hue: p.pick(['hue', 'iceTint'], 200) / 360,
  spread: p.pick(['spectrumSpread'], 25) / 360,
  sat: p.pick(['saturation', 'tintStrength'], 70) / 100,
  glow: p.pick(['glow'], 30) / 100,
  grain: p.pick(['grain'], 0), rate: p.pick(['sparkleRate'], 0),
  glyph: p.pick(['glyphSize'], 32),
  liquid: p.pick(['liquidDistortion'], 0) / 100,
  blend: p.pick(['surfaceBlend'], -100) / 100,
});

type Field = (x: number, y: number, g: Glint, t: number, w: number) =>
  [number, number];

const rot = (x: number, y: number, a: number): [number, number] =>
  [x * Math.cos(a) + y * Math.sin(a), -x * Math.sin(a) + y * Math.cos(a)];

const FIELDS: Record<string, Field> = {
  facets: (x, y, g, t) => {
    const s = 6 + g.pitch * 1.6;
    const [u, v] = [x / s, y / s];
    const cx = Math.floor(u), cy = Math.floor(v);
    let best = 9, bx = 0, by = 0;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const px = cx + i + hash2(cx + i, cy + j, 1);
        const py = cy + j + hash2(cx + i, cy + j, 2);
        const d = Math.hypot(u - px, v - py);
        if (d < best) { best = d; bx = cx + i; by = cy + j; }
      }
    }
    const a = hash2(bx, by, 3) * Math.PI + g.angle + t * 0.2 * g.scatter;
    const l = Math.max(0, Math.cos(a * 2)) ** (g.falloff * 1.4);
    return [l * (1 - best * 0.5), hash2(bx, by, 4)];
  },
  dust: (x, y, g, t) => {
    const s = 3 + g.size * 2;
    const cx = Math.floor(x / s), cy = Math.floor(y / s);
    const on = hash2(cx, cy, 7) < g.density * 0.35;
    const tw = 0.5 + 0.5 * Math.sin(t * 5 + hash2(cx, cy, 8) * 30);
    const d = Math.hypot(x / s - cx - 0.5, y / s - cy - 0.5);
    const l = on ? Math.max(0, 1 - d * 2.4) ** g.falloff * tw : 0;
    return [l, hash2(cx, cy, 9)];
  },
  veil: (x, y, g, t) => {
    const [u, v] = rot(x, y, g.angle);
    const w = noise2(x / 90, y / 90, 3) * 6 * g.scatter;
    const ph = (u / (8 + g.pitch * 5) + w + t * 0.05) % 1;
    const band = 0.5 + 0.5 * Math.sin((ph + (v / 400)) * Math.PI * 2);
    return [band ** g.falloff * (0.45 + g.sheen * 0.5), ph];
  },
  frost: (x, y, g) => {
    const s = 10 + g.pitch * 2;
    const r = Math.abs(noise2(x / s, y / s, 5) - 0.5) * 2;
    const ridge = (1 - r) ** (6 / g.falloff);
    const fine = noise2(x / (g.size + 1), y / (g.size + 1), 6);
    const cover = smooth(1 - g.sheen, 1, noise2(x / 160, y / 160, 2));
    return [clamp(ridge * 0.9 + fine * 0.25) * cover, 0.55 + fine * 0.1];
  },
  weave: (x, y, g) => {
    const [u, v] = rot(x, y, g.angle);
    const s = 4 + g.size * 2.4, r = Math.max(1, g.pitch / 6);
    const a = (u / s) % 1, b = (v / (s * r)) % 1;
    const over = (Math.floor(u / s) + Math.floor(v / (s * r))) % 2 === 0;
    const cyl = (f: number): number => Math.sin(Math.abs(f) * Math.PI);
    const l = over ? cyl(a) : cyl(b) * 0.55;
    return [l ** (2 / g.falloff) * (0.4 + g.sheen * 0.6), over ? 0.1 : 0.2];
  },
  surge: (x, y, g, t) => {
    const w = noise2(x / 120, y / 120, 8) * 90 * g.scatter;
    const s = 2 + g.pitch * 0.5;
    const col = Math.floor((y + w) / s);
    const run = hash2(col, 3, 5) * 400 + t * 40 * hash2(col, 4, 5);
    const on = noise2((x + run) / (30 + 120 * hash2(col, 5, 5)), col, 4);
    const shard = Math.max(1, g.size);
    const cut = noise2(x / (4 * shard), y / (2 * shard), 7);
    const l = smooth(1 - g.density, 1, on) ** g.falloff
      * (0.5 + 0.5 * cut);
    return [l, (col * 0.013 + x / 900) % 1];
  },
  opaline: (x, y, g) => {
    const s = 2 + g.pitch;
    const w = (noise2(x / 60, y / 60, 4) - 0.5) * 30 * g.scatter;
    const f = Math.abs(((x + w) / s) % 1 - 0.5) * 2;
    const ds = Math.max(1, Math.round(g.size));
    const dust = hash2(Math.floor(x / ds), Math.floor(y / ds), 3) < g.density
      * 0.08 ? 1 : 0;
    const l = (1 - f) ** 3 * 0.5 + g.sheen * 0.4 * noise2(x / 50, y / 50, 1)
      + dust * 0.6;
    return [clamp(l) ** g.falloff, (x / 500 + y / 700) % 1];
  },
  strands: (x, y, g, t) => {
    const s = 4 + g.pitch;
    const w = Math.sin(y / (6 + g.pitch) + noise2(x / 80, y / 80, 2) * 6
      + t * 0.5) * g.scatter * 14;
    const f = Math.abs(((x + w) / s) % 1 - 0.5) * 2;
    const th = 0.06 + g.size * 0.05;
    const on = hash2(Math.floor((x + w) / s), 1, 4) < g.density ? 1 : 0;
    return [on * smooth(1, 1 - th * 2.4, f) ** g.falloff,
      hash2(Math.floor((x + w) / s), 2, 4)];
  },
  moire: (x, y, g) => {
    const [u, v] = rot(x, y, g.angle);
    const s = 3 + g.pitch * 0.6;
    const bend = noise2(x / 200, y / 200, 1) * g.scatter * 60;
    const a = Math.sin((u + bend) / s * Math.PI);
    const b = Math.sin((v + u * 0.04) / (s * 1.07) * Math.PI);
    const crescent = 0.6 + 0.4 * Math.sin(u / (g.size * 12 + 8)
      + v / (g.size * 9 + 8));
    const m = (0.5 + 0.5 * a * b) * crescent;
    return [m ** (g.falloff * 1.6), 0.6];
  },
};

function typography(x0: number, y0: number, g: Glint, t: number):
  [number, number] {
  const flow = noise2(x0 / 70, y0 / 70, 31) - 0.5;
  const x = x0 + flow * g.scatter * 60, y = y0 + flow * g.sheen * 40;
  const s = Math.max(8, g.glyph * 0.5 + g.size * 1.5);
  const cx = Math.floor(x / s), cy = Math.floor(y / (s * 1.75));
  const on = hash2(cx, cy, 2) < g.density;
  const ch = String.fromCharCode(33 + Math.floor(hash2(cx, cy, 3) * 90));
  const u = (x / s) % 1, v = (y / (s * 1.75)) % 1;
  const l = (on ? marketingGlyphAt(ch, u, v) : 0)
    * (0.4 + 0.6 * g.sheen) ** (1 / Math.max(0.3, g.falloff));
  return [l, (hash2(cx, cy, 1) + t * 0.05) % 1];
}

export const glintEngine: MarketingEngine = (src, p, t) => {
  const g = read(p);
  const field = FIELDS[p.str('glintStyle')] ?? typography;
  const ground = p.col('ground');
  const out = marketingRaster(src.width, src.height);
  const c = p.contrast(), b = p.brightness();
  for (let y = 0; y < src.height; y++) {
    for (let x = 0; x < src.width; x++) {
      const base = sample(src, x, y);
      const lum = clamp((luma(base) - 0.5) * (1 + c) + 0.5 + b);
      const [wx, wy] = warp(x, y, g);
      const [f0, ph] = field(wx, wy, g, t, src.width);
      const l0 = f0 * modulate(x, y, g, t);
      const l = l0 * (0.25 + 0.75 * lum) * g.intensity * 1.6;
      const spec = saturate(hue((g.hue + ph * g.spread) % 1, 1, 1), g.sat);
      let col = mixRgb(ground, base, g.blend >= 0 ? 0.08 + g.blend * 0.3
        : 0.28 + g.sheen * 0.2);
      col = [col[0] + spec[0] * l, col[1] + spec[1] * l,
        col[2] + spec[2] * l] as Rgb;
      put(out, x, y, [clamp(col[0]), clamp(col[1]), clamp(col[2])]);
    }
  }
  return { raster: glow(out, 4, g.glow * 0.6) };
};

/** Scatter bends the field; angle and pitch tilt and rescale it. */
function warp(x: number, y: number, g: Glint): [number, number] {
  const k = (g.scatter + g.liquid) * 18;
  const wx = x + (noise2(x / 55, y / 55, 21) - 0.5) * k;
  const wy = y + (noise2(x / 55, y / 55, 22) - 0.5) * k;
  const a = (g.angle - Math.PI / 2) * 0.35, sc = 0.8 + g.pitch / 60;
  return [(wx * Math.cos(a) + wy * Math.sin(a)) * sc,
    (-wx * Math.sin(a) + wy * Math.cos(a)) * sc];
}

/** Density thins the light, grain roughens it, the rate twinkles it. */
function modulate(x: number, y: number, g: Glint, t: number): number {
  const keep = smooth(0.15 - g.density, 0.45 - g.density * 0.6 + 0.2,
    noise2(x / 38, y / 38, 11) + 0.3);
  const rough = g.grain > 0 ? 1 + (hash2(Math.floor(x / g.grain),
    Math.floor(y / g.grain), 13) - 0.5) * 0.5 : 1;
  const tw = g.rate > 0 ? 0.7 + 0.3 * Math.sin(t * g.rate
    + hash2(Math.floor(x / 9), Math.floor(y / 9), 14) * 20) : 1;
  return mix(1, keep * 1.6, 0.45) * rough * tw;
}
