// The glass editor: the picture seen through fluted reeds, glass
// blocks or a frosted pane, with bevel light, grout, grain and an ink
// band; and the drifting leaded bars of the glass-drift page.
import { glow, mapPixels, mixRgb } from '../fx';
import {
  clamp, hash2, luma, noise2, type Rgb, sample, smooth, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

interface Cell { u: number; v: number; id: number; edge: number }

function cellOf(shape: string, x: number, y: number, w: number,
  h: number, cols: number, rows: number): Cell {
  const cw = w / cols;
  const cx = Math.floor(x / cw);
  const u = (x - cx * cw) / cw;
  if (shape === 'Blocks') {
    const ch = h / rows, cy = Math.floor(y / ch);
    const v = (y - cy * ch) / ch;
    return { u, v, id: cx * 131 + cy,
      edge: Math.min(u, 1 - u, v, 1 - v) };
  }
  return { u, v: 0.5, id: cx, edge: Math.min(u, 1 - u) };
}

function refract(c: Cell, p: MarketingParams, x: number, y: number,
  w: number, h: number, cols: number): [number, number] {
  const cw = w / cols;
  const mag = p.num('magnify', 0.8), bend = p.num('edgeBend', 0.3);
  const spread = p.num('reedSpread', 0.5);
  const o = (c.u - 0.5) * 2;
  const bent = Math.sign(o) * Math.abs(o) ** (1 + bend * 1.5);
  const centre = (Math.floor(x / cw) + 0.5) * cw;
  const jit = (hash2(c.id, 1, 3) - 0.5) * spread * cw * 1.4;
  const sx = centre + bent * cw * 0.5 * (1 - mag) + jit;
  let sy = y + (noise2(x / 30, y / 40, 2) - 0.5) * p.num('stretch', 0.3) * 10;
  if (c.v !== 0.5) {
    const rh = h / Math.max(1, Math.round(h / (cw * p.num('blockHeight', 1))));
    const cyc = (Math.floor(y / rh) + 0.5) * rh;
    sy = cyc + (c.v - 0.5) * 2 * rh * 0.5 * (1 - mag);
  }
  return [sx, sy];
}

export const glassEngine: MarketingEngine = (src, p, t) => {
  const shape = p.str('shape');
  if (p.slug === 'glass-drift-default-look') return drift(src, p, t);
  const cols = Math.round(p.num('columns', 64));
  const rows = Math.round(cols * (src.height / src.width)
    / p.num('blockHeight', 1) / 1.0);
  const frost = p.num('frost', 0.5), keep = p.num('sourceColour', 0.6);
  const shadow = p.col('shadow'), light = p.col('light');
  const ang = p.num('lightAngle', 30) * Math.PI / 180;
  const cover = shape === 'Pane' ? p.num('paneCover', 0.6) : 1;
  const grain = p.num('grain', 0);
  const out = mapPixels(src, (x, y) => {
    const c = cellOf(shape, x, y, src.width, src.height, cols, rows);
    const [sx, sy] = refract(c, p, x, y, src.width, src.height, cols);
    if (shape === 'Pane' && x > src.width * cover) {
      return plain(src, x, y, p, 0);
    }
    let col = sample(src, sx, sy);
    for (let k = 1; k <= Math.round(frost * 2); k++) {
      const q = sample(src, sx + (hash2(x, y, k) - 0.5) * frost * 6,
        sy + (hash2(y, x, k) - 0.5) * frost * 6);
      col = mixRgb(col, q, 0.5);
    }
    const lum = luma(col);
    col = mixRgb([lum, lum, lum], col, keep);
    col = tone(col, p.contrast(), p.brightness());
    col = strips(col, c, p, src.height, y);
    return lit(col, c, p, ang, shadow, light, grain, x, y);
  });
  return { raster: glow(out, 3, p.num('glassGlow', 0) * 0.3) };
};

function plain(src: Parameters<MarketingEngine>[0], x: number, y: number,
  p: MarketingParams, haze: number): Rgb {
  const c = tone(sample(src, x, y), p.contrast(), p.brightness());
  return mixRgb(c, p.col('light'), haze + p.num('haze', 0) * 0.5);
}

function lit(col: Rgb, c: Cell, p: MarketingParams, ang: number,
  shadow: Rgb, light: Rgb, grain: number, x: number, y: number): Rgb {
  const bevel = p.num('bevel', 0.3);
  const o = (c.u - 0.5) * 2;
  const facing = Math.cos(ang) * -o;
  let k = smooth(0, bevel, c.edge) * 0 + facing * Math.min(1, Math.abs(o)
    ** 2) * p.num('rimLight', 0.2) * 0.6;
  k -= (1 - smooth(0, bevel, c.edge)) * p.num('depthShadow', 0.25) * 0.5;
  let out = k >= 0 ? mixRgb(col, light, clamp(k))
    : mixRgb(col, shadow, clamp(-k));
  const gw = p.num('groutWidth', 0);
  const gt = p.num('groutTone', 0.2);
  if (gw > 0 && c.edge < gw) out = mixRgb(out, [gt, gt, gt], 0.85);
  const bs = p.num('bandStrength', 0);
  if (bs > 0) {
    const bt = p.num('bandTone', 0.3), bw = p.num('bandWidth', 0.1);
    out = mixRgb(out, p.col('bandInk'), bs * (1 - smooth(0, bw,
      Math.abs(y / 600 - bt))) * 0.8);
  }
  const gs = Math.max(1, Math.round(p.num('grainSize', 1)));
  const n = (hash2(Math.floor(x / gs), Math.floor(y / gs), 9) - 0.5) * (grain
    + p.num('frostGrain', 0)) * 0.4;
  return [clamp(out[0] + n), clamp(out[1] + n), clamp(out[2] + n)];
}

function drift(src: Parameters<MarketingEngine>[0], p: MarketingParams,
  t: number): ReturnType<MarketingEngine> {
  const bars = Math.round(p.num('barsDownTheFrame', 34));
  const lead = p.num('leadingBars', 0.2);
  const dir = p.str('direction') === 'left' ? -1 : 1;
  const amt = p.num('barAmount', 0.8), smear = p.num('smear', 0.9);
  const out = mapPixels(src, (x, y) => {
    const row = Math.floor(y / (src.height / bars));
    const thick = 0.25 + p.num('irregularThickness', 0.5) * hash2(row, 5, 2)
      + lead * 0.4;
    const inBar = ((y / (src.height / bars)) % 1) < thick;
    const len = p.num('barLength', 0.3) * src.width * (0.4 + hash2(row, 6, 1));
    const subj = smooth(p.num('subjectThreshold', 0.1), 0.5,
      luma(sample(src, x, y)));
    const follow = 1 - p.num('followSubject', 0) * (1 - subj);
    const broken = hash2(Math.floor(x / 40), row, 4) < p.num('fragments', 0)
      * 0.5 ? 0.3 : 1;
    const origin = Math.abs(x / src.width - p.num('barOrigin', 0.5));
    const tail = 1 - p.num('tailFade', 0) * origin;
    const shift = inBar ? dir * len * amt * smear * follow * broken * tail
      * (0.5 + 0.5 * Math.sin(t + row)) : 0;
    const lensK = p.num('lens', 0) * Math.sin(((y / (src.height / bars)) % 1)
      * Math.PI) * 6 * (inBar ? 1 : 0);
    const refr = Math.sin(y / 9 + t) * p.num('refraction', 0) * 6;
    const a = sample(src, x - shift + refr, y + lensK);
    const b = sample(src, x - shift * 0.5, y);
    const c = mixRgb(a, b, 0.5);
    const split = p.num('prismSplit', 4) * (inBar ? 1 : 0);
    const r = sample(src, x - shift - split, y)[0];
    const bl = sample(src, x - shift + split, y)[2];
    const pt = p.num('prismTint', 0) * 0.3 * (inBar ? 1 : 0);
    const cut = p.num('cutIntoSubject', 0) * 0.3 * subj * (inBar ? 1 : 0);
    return tone([r + pt, c[1] - cut, bl + pt * 0.5], p.contrast(),
      p.brightness());
  });
  return { raster: glow(out, 4, p.num('edgeLight', 0.5) * 0.2) };
}

/** Pane extras: rib steps, glass colour, bottom shade, liquid strips,
 * edge dispersion, liquid blur and dark rim. */
function strips(col: Rgb, c: Cell, p: MarketingParams, h: number,
  y: number): Rgb {
  const steps = p.num('ribSteps', 0), tint = p.num('glassColour', 0);
  const liquid = p.num('liquidStrips', 0), rim = p.num('darkRim', 0);
  let out = col;
  if (tint > 0) out = mixRgb(out, p.col('light'), tint * 0.25);
  if (steps > 0) {
    const q = Math.round(c.u * 4) / 4;
    out = mixRgb(out, [out[0] * (0.8 + q * 0.4), out[1] * (0.8 + q * 0.4),
      out[2] * (0.8 + q * 0.4)], steps);
  }
  const shade = 1 - p.num('bottomShade', 0) * smooth(0.4, 1, y / h) * 0.6;
  const disp = p.num('edgeDispersion', 0) * (1 - smooth(0, 0.25, c.edge));
  const blur = p.num('liquidBlur', 0) * 0.3;
  const k = shade * (1 - rim * (1 - smooth(0, 0.12, c.edge)) * 0.7)
    * (1 - liquid * 0.2 * (1 - smooth(0, 0.3, c.edge)));
  out = mixRgb(out, [out[0] * (1 + disp), out[1], out[2] * (1 - disp * 0.5)],
    liquid > 0 ? 1 : 0.6);
  return [clamp(out[0] * k + blur * 0.05), clamp(out[1] * k + blur * 0.05),
    clamp(out[2] * k + blur * 0.05)];
}
