// Tone and surface looks: infrared and thermal colour maps, solarize,
// emboss, letterpress, CRT, ink crosshatch and blueprint, and knit.
import { glow, grain, mapPixels, mixRgb } from '../fx';
import {
  areaMean, blurPlane, clamp, hash2, luma, lumaMap, noise2, type Rgb,
  sample, smooth,
  sobel, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

const STOPS = ['shadows', 'lowTones', 'lowerMidtones', 'midtones',
  'upperMidtones', 'highTones', 'highlights'];

function ramp(p: MarketingParams, l: number): Rgb {
  const f = clamp(l) * (STOPS.length - 1);
  const i = Math.min(STOPS.length - 2, Math.floor(f));
  return mixRgb(p.col(STOPS[i] ?? 'shadows'),
    p.col(STOPS[i + 1] ?? 'highlights'), f - i);
}

export const falseColourEngine: MarketingEngine = (src, p) => {
  const thermal = p.slug === 'thermal';
  const smoothing = p.num('toneSmoothing', 0.3);
  const lum = blurPlane(lumaMap(src), src.width, src.height,
    Math.round(smoothing * 6));
  const split = p.str('placement') === 'Split';
  const out = mapPixels(src, (x, y, c) => {
    const i = y * src.width + x;
    if (split && x < src.width / 2) return c;
    const t = tone(c, p.contrast() * 0.6, 0);
    const sm = p.num('toneSmoothing', 0);
    if (thermal) return ramp(p, clamp((lum[i] ?? 0) * 1.15 * (1
      + p.contrast() * 0.5)));
    const green = clamp((t[1] - Math.max(t[0], t[2])) * 4);
    const pink: Rgb = [clamp(t[1] * 1.15 + 0.2), t[0] * 0.55,
      clamp(t[1] * 0.75 + 0.1)];
    const sky: Rgb = [t[0] * 0.8, t[1] * 0.95, clamp(t[2] * 1.1)];
    const lm = mixRgb([luma(t), luma(t), luma(t)], [lum[i] ?? 0, lum[i] ?? 0,
      lum[i] ?? 0], sm);
    const base = mixRgb(lm, sky, 0.55);
    return mixRgb(base, pink, smooth(0, 0.6, green));
  });
  return { raster: grain(out, p.num('grain', 3) / 16, 7) };
};

export const solarizeEngine: MarketingEngine = (src, p) => {
  const thr = p.num('reversalEdgeThreshold', 0.48);
  const str = p.num('effectStrength', 0.96);
  const bright = p.num('photoBrightness', 0.85);
  const lum = lumaMap(src);
  const { mag } = sobel(blurPlane(lum, src.width, src.height, 1), src.width,
    src.height);
  const halo = p.num('haloRadius', 12), width = p.num('contourWidth', 4);
  const edge = p.col('contourColor');
  const out = mapPixels(src, (x, y) => {
    const i = y * src.width + x;
    const l = lum[i] ?? 0;
    const s = l > thr ? 1 - (l - thr) / (1 - thr) * str - (1 - str) * 0 : l
      / thr;
    const g = clamp(s * bright + (1 - bright) * 0.1);
    const e = smooth(0.4, 0.9, (mag[i] ?? 0) * width / 4);
    return mixRgb([g * 0.93, g * 0.96, g], edge, e * 0.7 * (halo > 0 ? 1 : 0));
  });
  return { raster: glow(out, Math.round(halo / 3), 0.12) };
};

export const embossEngine: MarketingEngine = (src, p) => {
  const w = src.width, h = src.height;
  const lum = blurPlane(lumaMap(src), w, h, Math.round(p.num('heightBlur', 1)));
  const { gx, gy } = sobel(lum, w, h);
  const ang = p.num('lightAngle', -132) * Math.PI / 180;
  const el = p.num('lightElevation', 24) * Math.PI / 180;
  const depth = p.num('reliefDepth', 11) / 6;
  const sign = (p.str('press') === 'Deboss' ? -1 : 1)
    * (p.str('polarity') === 'Dark raised' ? -1 : 1);
  const paper = p.col('paperColour'), shade = p.col('shadowTint');
  const fibre = p.num('paperFibre', 0.5), crease = p.num('creaseShading', 0.5);
  return { raster: mapPixels(src, (x, y) => {
    const i = y * w + x;
    const nx = -(gx[i] ?? 0) * depth * sign, ny = -(gy[i] ?? 0) * depth * sign;
    const l = (nx * Math.cos(ang) + ny * Math.sin(ang)) * Math.cos(el)
      + Math.sin(el) * 0.5 + ((lum[i] ?? 0) - 0.5) * p.num('toneToEdges', 0);
    const k = clamp(0.5 + l * 0.9 * (1 - p.num('lightSoftness', 0) / 24));
    const c = k > 0.5 ? mixRgb(paper, [1, 1, 1], (k - 0.5) * 1.6)
      : mixRgb(paper, shade, (0.5 - k) * 2 * (0.6 + crease * 0.6));
    const f = (noise2(x / 1.2, y / 1.2, 3) - 0.5) * fibre * 0.08;
    return [clamp(c[0] + f), clamp(c[1] + f), clamp(c[2] + f)];
  }) };
};

export const crtEngine: MarketingEngine = (src, p) => {
  const curve = p.num('curvature', 0.8) * 0.25;
  const zoom = p.num('zoom', 1), grid = Math.max(2, p.num('gridSize', 4));
  const tint = p.col('screenTint');
  const out = mapPixels(src, (x, y) => {
    const u = (x / src.width - 0.5) * 2, v = (y / src.height - 0.5) * 2;
    const r2 = u * u + v * v;
    const k = (1 + curve * r2) / zoom;
    const sx = (u * k * 0.5 + 0.5) * src.width, sy = (v * k * 0.5 + 0.5)
      * src.height;
    if (sx < 0 || sy < 0 || sx >= src.width || sy >= src.height) {
      return [0.01, 0.01, 0.012];
    }
    const c = tone(sample(src, sx, sy), p.contrast(), p.brightness());
    const gx = (x % grid) / grid, gy = (y % grid) / grid;
    const mask: Rgb = gx < 0.33 ? [1, 0.45, 0.45] : gx < 0.66
      ? [0.45, 1, 0.45] : [0.45, 0.45, 1];
    const line = gy < 0.25 ? 0.62 : 1;
    const vig = 1 - 0.35 * r2 * 0.5;
    return [clamp(c[0] * mask[0] * line * vig * tint[0] * 1.4),
      clamp(c[1] * mask[1] * line * vig * tint[1] * 1.4),
      clamp(c[2] * mask[2] * line * vig * tint[2] * 1.4)];
  });
  return { raster: glow(out, 5, 0.3) };
};

export const inkEngine: MarketingEngine = (src, p) => {
  const blue = p.str('mode') === 'Blueprint';
  const scale = p.num('markScale', 10), str = p.num('pigmentStrength', 0.9);
  const emph = p.num('edgeEmphasis', 0.7), tex = p.num('paperTexture', 0.4);
  const lum = blurPlane(lumaMap(src), src.width, src.height, 1);
  const { mag } = sobel(lum, src.width, src.height);
  const ink = p.col('ink'), paper = p.col('paper');
  return { raster: mapPixels(src, (x, y) => {
    const i = y * src.width + x, l = lum[i] ?? 0;
    const e = clamp((mag[i] ?? 0) * emph * 2.2);
    let k = 0;
    if (blue) {
      const grid = x % (scale * 3) < 1 || y % (scale * 3) < 1 ? 0.18 : 0;
      k = Math.max(e, grid * (1 - l * 0.5));
    } else {
      const d = 1 - l;
      const hatch = (a: number): number => {
        const q = (x * Math.cos(a) + y * Math.sin(a)) / (scale * 0.35);
        return ((q % 1) + 1) % 1 < 0.2 ? 1 : 0;
      };
      k = (d > 0.25 ? hatch(0.78) : 0) + (d > 0.45 ? hatch(-0.78) : 0)
        + (d > 0.68 ? hatch(0.1) : 0) + (d > 0.84 ? hatch(1.67) : 0);
      k = Math.max(clamp(k) * 0.9, e * 0.8);
    }
    const n = (noise2(x / 2, y / 2, 4) - 0.5) * tex * 0.2;
    return mixRgb([clamp(paper[0] + n), clamp(paper[1] + n),
      clamp(paper[2] + n)], ink, clamp(k * str));
  }) };
};

export const letterpressEngine: MarketingEngine = (src, p) => {
  const pop = p.str('mode') === 'Pop Dots';
  const lvl = p.num('inkLevel', 0.6), sh = p.num('shadowInkLevel', 0.5);
  const two = p.str('inks') === '2';
  const miss = p.num('misregister', 0.3) * 3;
  const ink = p.col('ink'), shadow = p.col('shadowInk');
  const paper = p.col('paperColour'), speck = p.num('inkSpeckle', 0.5);
  const lum = blurPlane(lumaMap(src), src.width, src.height,
    Math.round(p.num('shapeSmoothing', 0.3) * 4));
  return { raster: mapPixels(src, (x, y) => {
    const at = (dx: number): number => lum[Math.min(src.height - 1, y)
      * src.width + clamp(Math.round(x + dx), 0, src.width - 1)] ?? 0;
    const l = at(0);
    const lc = clamp((l - 0.5) * (1 + p.contrast()) + 0.5);
    let a = lc < lvl * (pop ? 0.9 : 1) ? 1 : 0;
    if (pop) {
      const cell = 7;
      const d = Math.hypot((x % cell) - cell / 2, (y % cell) - cell / 2);
      a = d < (1 - lc) * cell * 0.6 * (0.5 + lvl) ? 1 : 0;
    }
    const b = two && at(miss * 3) < sh * 0.6 ? 1 : 0;
    const dot = hash2(x, y, 5) > 1 - speck * 0.12 ? 0.35 : 0;
    const pg = (hash2(x, y, 8) - 0.5) * p.num('paperGrain', 0) * 0.12;
    let c = mixRgb([paper[0] + pg, paper[1] + pg, paper[2] + pg], shadow,
      b * 0.9);
    c = mixRgb(c, ink, clamp(a - dot));
    const deb = p.num('debossDepth', 0.4) * 0.1 * (a ? 1 : 0)
      * (noise2(x / 1.5, y / 1.5, 2) - 0.5);
    return [clamp(c[0] + deb), clamp(c[1] + deb), clamp(c[2] + deb)];
  }) };
};

export const knitEngine: MarketingEngine = (src, p) => {
  const s = Math.max(7, p.num('stitchSize', 40) * 0.42);
  const off = p.num('alternateRowOffset', 0.07), fib = p.num('fibre', 0.8);
  const relief = p.num('yarnRelief', 1), side = p.num('sideLight', 0.8);
  const pal = p.str('palette');
  const soft = mapPixels(src, (x, y) => areaMean(src, x - s / 2, y - s / 2,
    x + s / 2, y + s / 2));
  const q = pal === 'Limited yarn' ? 4 : pal === 'Rich yarn' ? 8 : 64;
  return { raster: mapPixels(soft, (x, y, c) => {
    const row = Math.floor(y / (s * 0.9));
    const sx = x + (row % 2 ? off * s * 3 : 0);
    const u = (sx / s) % 1, v = (y / (s * 0.9)) % 1;
    const leg = (cu: number, lean: number): number => {
      const d = Math.abs((u - cu) - lean * (v - 0.5));
      return 1 - smooth(0.12, 0.3, d);
    };
    const body = Math.max(leg(0.27, 0.42), leg(0.73, -0.42));
    const ridge = body * (0.55 + 0.45 * Math.sin(v * Math.PI));
    const lit = 1 + side * 0.25 * (u < 0.5 ? 1 : -1) * body;
    const f = 1 + (noise2(x * 1.6, y * 0.5, 6) - 0.5) * fib * 0.6;
    const k = (0.42 + 0.7 * ridge * relief) * lit * f;
    const m = (z: number): number => clamp(Math.round(z * q) / q);
    return [clamp(m(c[0]) * k * 1.2), clamp(m(c[1]) * k * 1.2),
      clamp(m(c[2]) * k * 1.2)];
  }) };
};
