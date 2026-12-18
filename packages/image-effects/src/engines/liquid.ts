// Moving surfaces: melting liquid, chrome scales, pool light, rain
// reveal, spectral split and trace motion.
import { glow, hue, mapPixels, mixRgb, saturate } from '../fx';
import {
  blurPlane, clamp, hash2, luma, lumaMap, noise2, type Rgb, sample, smooth,
  sobel, tone,
} from '../raster';
import type { MarketingParams } from '../params';
import type { MarketingEngine } from './types';

const subjectMask = (lum: Float32Array, thr: number): Float32Array =>
  lum.map((v) => smooth(thr, thr + 0.15, v));

export const meltEngine: MarketingEngine = (src, p, t) => {
  const zx = p.num('zoneAcross', 0.5) * src.width;
  const zy = p.num('zoneDown', 0.47) * src.height;
  const zw = p.num('zoneWidth', 0.46) * src.width / 2;
  const zh = p.num('zoneHeight', 0.9) * src.height / 2;
  const pull = p.num('pull', 0.04) * src.width;
  const waves = p.num('wavesDownTheZone', 12);
  const split = p.num('colourSplit', 6), iri = p.num('iridescence', 1);
  const gloss = p.num('gloss', 0.7);
  const t0 = p.on('animate') ? t : 0;
  const out = mapPixels(src, (x, y) => {
    const dz = Math.hypot((x - zx) / zw, (y - zy) / zh);
    const inside = 1 - smooth(1 - p.num('softEdge', 0.6), 1, dz);
    const fold = Math.sin((y - zy) / zh * waves + t0) * 0.5
      + (noise2(y / 30, t0, 3) - 0.5) * p.num('unevenFolds', 0.5) * 2;
    const subj = smooth(p.num('subjectThreshold', 0.1), 0.5,
      luma(sample(src, x, y)));
    const sway = Math.sin(y / 20 + t0 * 2) * p.num('tongueSway', 0) * 10;
    const tips = Math.abs(fold) ** (1 - p.num('sharpTips', 0) * 0.6);
    const dx = (pull * (1 + tips * Math.sign(fold))
      + p.num('tongueLength', 5) * 8 * noise2(y / 25, 4, 1) + sway)
      * inside * (0.4 + 0.6 * subj);
    const r = sample(src, x - dx - split * inside, y)[0];
    const g = sample(src, x - dx, y)[1];
    const b = sample(src, x - dx + split * inside, y)[2];
    const v: Rgb = [r, g, b];
    const sheen = hue((y / src.height + fold * 0.1) % 1, 0.7, 1);
    return mixRgb(v, sheen, inside * iri * 0.18 * (0.5 + gloss * 0.5));
  });
  return { raster: glow(out, 3, 0.12 * gloss) };
};

export const scalesEngine: MarketingEngine = (src, p, t) => {
  const n = p.num('scalesAcross', 160) / 3;
  const rnd = p.num('roundness', 0.8), seam = p.num('seamWidth', 0.08);
  const dome = p.num('domeDepth', 0.7), iri = p.num('iridescence', 0.85);
  const blk = p.num('blackChrome', 0.8), gl = p.num('glint', 0.7);
  const ang = p.num('lightAngle', 135) * Math.PI / 180;
  const cw = src.width / n, rh = cw * 0.6;
  return { raster: mapPixels(src, (x, y) => {
    const row = Math.floor(y / rh);
    const sx = x + (row % 2 ? cw / 2 : 0);
    const u = ((sx / cw) % 1) * 2 - 1, v = ((y / rh) % 1) * 2 - 1;
    const r = Math.hypot(u, v * (1 + (1 - rnd))) ;
    const z = Math.sqrt(Math.max(0, 1 - Math.min(1, r) ** 2)) * dome;
    const nx = u * dome * 0.6, ny = v * dome * 0.6;
    const wv = p.num('waveWarp', 0) * 14, ws = p.num('waveSize', 1);
    const wx = Math.sin(y / (30 * ws) + t * 0.3) * wv;
    const wy = Math.cos(x / (30 * ws) + t * 0.3) * wv;
    const rf = p.num('lensRefraction', 0) * 14;
    const ps = p.num('prismSplit', 0);
    const c0 = sample(src, x + nx * rf + wx, y + ny * rf + wy);
    const c = tone([sample(src, x + nx * rf + wx + ps, y + wy)[0], c0[1],
      sample(src, x + nx * rf + wx - ps, y + wy)[2]], p.contrast(),
    p.brightness());
    const l = luma(c);
    const lightK = Math.max(0, nx * Math.cos(ang) + ny * Math.sin(ang))
      + z * 0.3;
    const film = hue((p.num('filmHue', 0) + 0.55 + l * 0.35 + u * 0.05
      + v * 0.05 + t * 0.02) % 1, 0.6, 0.9);
    const dark = 0.12 + l * (1 - blk) * 0.8;
    const metal = mixRgb([dark, dark, dark], film, iri * (0.1 + l * 0.35));
    const spec = Math.max(0, lightK) ** 3 * gl * 1.2;
    const seamK = smooth(1 - seam * 2, 1, r);
    return [clamp(metal[0] + spec - seamK * 0.7), clamp(metal[1] + spec
      - seamK * 0.7), clamp(metal[2] + spec - seamK * 0.7)];
  }) };
};

export const poolEngine: MarketingEngine = (src, p, t) => {
  const r = poolCore(src, p, t);
  return { raster: glow(r.raster, 4, p.num('glow', 0) * 0.5) };
};

const poolCore: MarketingEngine = (src, p, t) => {
  const n = p.num('cellsAcross', 8), rip = p.num('ripple', 0.55);
  const refr = p.num('refraction', 0.25) * 18, lw = p.num('lineWidth', 0.014);
  const inten = p.num('intensity', 1.2), fringe = p.num('colourFringe', 0.25);
  const loop = p.num('loopDuration', 10), drift = p.num('drift', 0.3);
  const t0 = p.on('animate') ? (t % loop) / loop * Math.PI * 2 : 0;
  const tint = p.col('waterColour'), lightC = p.col('lightColour');
  const field = (x: number, y: number): number => {
    const u = x / src.width * n, v = y / src.width * n;
    let best = 9, second = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const cx = Math.floor(u) + i, cy = Math.floor(v) + j;
        const px = cx + 0.5 + Math.sin(t0 + hash2(cx, cy, 1) * 6) * 0.4 * rip
          + t0 * drift * 0.1;
        const py = cy + 0.5 + Math.cos(t0 + hash2(cx, cy, 2) * 6) * 0.4 * rip;
        const d = Math.hypot(u - px, v - py);
        if (d < best) { second = best; best = d; }
        else if (d < second) second = d;
      }
    }
    return second - best;
  };
  return { raster: mapPixels(src, (x, y) => {
    const e = field(x, y);
    const dx = (field(x + 2, y) - field(x - 2, y)) * refr;
    const dy = (field(x, y + 2) - field(x, y - 2)) * refr;
    const lens = 1 + p.num('cellLens', 0) * (1 - smooth(0, 0.5, e)) * 0.3;
    const base0 = sample(src, (x - src.width / 2) / lens + src.width / 2
      + dx * 6, y + dy * 6);
    const base = tone(base0, p.contrast(), p.brightness());
    const shade = 1 - p.num('depthShade', 0) * (y / src.height) * 0.6;
    const specks = hash2(x, y, 6) < p.num('floorSpecks', 0) * 0.03 ? 0.4 : 0;
    const c0 = mixRgb(base, tint, p.num('waterTint', 0.35) * 0.6);
    const c: Rgb = [c0[0] * shade + specks, c0[1] * shade + specks,
      c0[2] * shade + specks];
    const echo = (1 - smooth(0, lw * 12, Math.abs(e - 0.18)))
      * p.num('rippleEcho', 0) * 0.4;
    const line = (1 - smooth(0, lw * 6, e)) * inten + echo;
    const f: Rgb = [line * (1 + fringe), line, line * (1 - fringe * 0.5)];
    const sp = hash2(Math.floor(x / (p.num('sparkleSize', 2) + 1)),
      Math.floor(y / (p.num('sparkleSize', 2) + 1)), 8)
      < p.num('sparkleAmount', 0) * 0.02 * p.num('sparkle', 0) * 2 ? 0.9 : 0;
    return [clamp(c[0] + lightC[0] * (f[0] * 0.36 + sp)),
      clamp(c[1] + lightC[1] * (f[1] * 0.36 + sp)),
      clamp(c[2] + lightC[2] * (f[2] * 0.36 + sp))];
  }), };
};

export const rainEngine: MarketingEngine = (src, p, t) => {
  const dens = p.num('density', 350), thr = p.num('threshold', 0.15);
  const emerge = p.num('emerge', 1.5);
  const fg = p.col('foreground'), bg = p.col('background');
  const t0 = p.on('animate') ? t : 2;
  return { raster: mapPixels(src, (x, y) => {
    const col = Math.floor(x / 3);
    const speed = 60 + hash2(col, 1, 4) * 120;
    const off = hash2(col, 2, 4) * src.height;
    const head = (t0 * speed + off) % (src.height * 1.4);
    const dist = head - y;
    const trail = dist > 0 && dist < 80 + hash2(col, 3, 4) * 160
      ? 1 - dist / 240 : 0;
    const wet = hash2(Math.floor(x / 2), Math.floor(y / 2), 6) < dens / 900
      ? 0.35 : 0;
    const reveal = clamp((trail + wet * (dist > 0 ? 1 : 0)) * emerge
      - thr * 0.5);
    const c = sample(src, x, y);
    const cover = mixRgb(bg, fg, 0.1);
    return mixRgb(cover, c, smooth(0.05, 0.6, reveal));
  }) };
};

export const splitEngine: MarketingEngine = (src, p, t) => {
  const cut = p.num('cutPosition', 0.47) * src.width;
  const right = p.str('side') !== 'left';
  const blocks = p.num('blocksAcross', 20);
  const h = p.num('blockHeight', 0.85) * (src.width / blocks);
  const irr = p.num('irregularSizes', 0.6), spec = p.num('spectralColour', 0.9);
  const hb = p.num('hue', 0.55), expo = p.num('exposure', 1.5);
  const streak = p.num('streakLength', 0.35) * src.width * 0.3;
  const sa = p.num('streakAmount', 0.7), lsp = p.num('lineSpacing', 4);
  const ldp = p.num('lineDepth', 0.65), slip = p.num('channelSlip', 3);
  return { raster: mapPixels(src, (x, y) => {
    const side = right ? x > cut : x < cut;
    const c = tone(sample(src, x, y), p.contrast(), p.brightness());
    if (!side) return c;
    const row = Math.floor(y / h);
    const w = (src.width / blocks) * (0.5 + irr * hash2(row, 2, 3));
    const bx = Math.floor(x / w), flat = p.num('blockFlatness', 0.6);
    const m = sample(src, (bx + 0.5) * w, (row + 0.5) * h);
    const mix = mixRgb(c, m, flat);
    const hh = (hb + luma(mix) * p.num('hueByTone', 0.5) + hash2(bx, row, 5)
      * p.num('huePerBlock', 0.9)) % 1;
    const col = mixRgb(mix, hue(hh, 0.85, clamp(luma(mix) * expo)), spec);
    const s = sa * Math.max(0, 1 - Math.abs(x - cut) / streak) * 0.5
      + p.num('cutGlow', 0) * Math.max(0, 1 - Math.abs(x - cut) / 12) * 0.5;
    const line = y % Math.round(lsp * 2) < lsp ? 1 : 1 - ldp * 0.5;
    const rr = sample(src, x + slip, y)[0];
    return [clamp((col[0] * 0.8 + rr * 0.2 + s) * line),
      clamp((col[1] + s) * line), clamp((col[2] + s) * line)];
  }) };
};

export const traceEngine: MarketingEngine = (src, p, t) => {
  const w = src.width, h = src.height;
  const lum = blurPlane(lumaMap(src), w, h, 1);
  const { mag } = sobel(lum, w, h);
  const amount = p.num('amount', 48) / 100, wt = p.num('weight', 24) / 100;
  const sens = p.num('sensitivity', 74) / 100;
  const age = p.num('ageColor', 18) / 100;
  const size = Math.max(3, p.num('markSize', 9));
  const fill = p.num('fill', 138) / 200;
  return { raster: mapPixels(src, (x, y, c) => {
    let acc: Rgb = [c[0] * 0.25, c[1] * 0.25, c[2] * 0.25];
    const copies = 2 + Math.round(p.num('persistenceMs', 1100) / 1500);
    for (let k = 1; k <= copies; k++) {
      const i = Math.floor(y) * w + clamp(Math.floor(x + k * size * wt * 1.4
        + Math.sin(t + k) * 2), 0, w - 1);
      const e = clamp((mag[i] ?? 0) * (0.4 + sens * 1.6)) * (1 - k / 5)
        * amount * 2.2 * (1 - k / (copies + 1)) / (1 - k / 5 || 1);
      const col = hue((k * 0.12 + age * 0.5 + y / h * 0.2) % 1, 0.8, 1);
      acc = [acc[0] + col[0] * e * fill, acc[1] + col[1] * e * fill,
        acc[2] + col[2] * e * fill];
    }
    return [clamp(acc[0] + c[0] * 0.3), clamp(acc[1] + c[1] * 0.3),
      clamp(acc[2] + c[2] * 0.3)];
  }) };
};

export function liquidSubject(p: MarketingParams, lum: Float32Array):
  Float32Array { return subjectMask(lum, p.num('subjectThreshold', 0.12)); }
void saturate;
