// Guilloche: the woven rosette lines of a banknote. Rings of two
// interwoven waves are drawn across the picture; the line is thick
// where the source is dark and thin where it is light, so the picture
// shows through as engraved ink.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import {
  copy, disc, hex, luma, mix, px, rng, svgOpen, toHex,
} from './kit';
import type { Rgb } from './kit';
import type { StyliseResult } from './types';

export interface GuillocheOptions {
  rings?: number;
  lobes?: number;
  /** Wave size as a share of the gap between rings. */
  wave?: number;
  /** Line width at mid grey, in pixels. */
  width?: number;
  ink?: string;
  paper?: string;
  /** 0 keeps the ink flat; 1 takes the colour of the picture. */
  tint?: number;
  seed?: number;
}

const DEFAULTS = { rings: 46, lobes: 9, wave: 1.35, width: 1.6,
  ink: '#10243f', paper: '#f3ead6', tint: 0.35, seed: 7 };

const SEGMENTS = 24;

function ringPoints(cx: number, cy: number, base: number, amp: number,
  lobes: number, phase: number): Array<[number, number]> {
  const n = Math.max(48, Math.ceil(2 * Math.PI * (base + amp) * 1.2));
  const pts: Array<[number, number]> = [];
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * Math.PI * 2;
    const r = base + amp * Math.sin(lobes * a + phase)
      + amp * 0.5 * Math.sin((lobes + 3) * a - phase * 1.7);
    pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
  }
  return pts;
}

function inkRing(out: MarketingRaster, src: MarketingRaster,
  pts: Array<[number, number]>, ink: Rgb, width: number, tint: number):
  string[] {
  const paths: string[] = [];
  const per = Math.ceil(pts.length / SEGMENTS);
  for (let s = 0; s < pts.length; s += per) {
    const seg = pts.slice(s, s + per + 1);
    let wsum = 0;
    for (const [x, y] of seg) {
      const c = px(src, x, y);
      const w = width * (0.3 + 1.7 * (1 - luma(c)));
      wsum += w;
      disc(out, x, y, w / 2, [mix(ink[0], c[0], tint),
        mix(ink[1], c[1], tint), mix(ink[2], c[2], tint)]);
    }
    const d = seg.map(([x, y], i) => `${i ? 'L' : 'M'}${x.toFixed(1)} `
      + `${y.toFixed(1)}`).join('');
    paths.push(`<path d="${d}" stroke-width="${(wsum / seg.length)
      .toFixed(2)}"/>`);
  }
  return paths;
}

export function guilloche(src: MarketingRaster,
  o: GuillocheOptions = {}): StyliseResult {
  const k = { ...DEFAULTS, ...o };
  const out = copy(src), paper = hex(k.paper), ink = hex(k.ink);
  for (let i = 0; i < out.data.length; i += 4) {
    out.data[i] = paper[0]; out.data[i + 1] = paper[1];
    out.data[i + 2] = paper[2]; out.data[i + 3] = 1;
  }
  const cx = src.width / 2, cy = src.height / 2;
  const reach = Math.hypot(cx, cy), gap = reach / k.rings;
  const rand = rng(k.seed);
  const paths: string[] = [];
  for (let i = 1; i <= k.rings; i++) {
    const pts = ringPoints(cx, cy, gap * i, gap * k.wave / 2, k.lobes,
      rand() * Math.PI * 2);
    paths.push(...inkRing(out, src, pts, ink, k.width, k.tint));
  }
  const svg = `${svgOpen(src.width, src.height, toHex(paper))}<g fill="none"`
    + ` stroke="${toHex(ink)}" stroke-linecap="round">${paths.join('')}</g>`
    + '</svg>';
  return { raster: out, svg, marks: [],
    info: { rings: k.rings, segments: paths.length } };
}
