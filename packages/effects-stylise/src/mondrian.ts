// Mondrian blocks: the picture is cut into rectangles of unequal size,
// each block takes the nearest colour of a small flat palette, and
// thick dark lines run between them.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import {
  copy, fillRect, hex, rng, stats, svgOpen, toHex,
} from './kit';
import type { Rgb } from './kit';
import type { StyliseMark, StyliseResult } from './types';

export interface MondrianOptions {
  blocks?: number;
  /** Line thickness in pixels. */
  line?: number;
  lineColour?: string;
  palette?: string[];
  /** Share of the blocks that take an accent; the rest stay white
   * (the palette's first colour). The most colourful blocks win. */
  accent?: number;
  minSide?: number;
  seed?: number;
}

const DEFAULTS = { blocks: 22, line: 6, lineColour: '#16130f',
  palette: ['#f4f1ea', '#c8281e', '#f2c200', '#1c4aa0'], accent: 0.4,
  minSide: 40, seed: 11 };

interface Block { x0: number; y0: number; x1: number; y1: number }

function split(w: number, h: number, min: number, rand: () => number):
  Block[] | null {
  const horiz = w >= h;
  const len = horiz ? w : h;
  if (len < min * 2) return null;
  const at = Math.round(min + (len - 2 * min) * (0.15 + rand() * 0.7));
  return horiz ? [{ x0: 0, y0: 0, x1: at, y1: h },
    { x0: at, y0: 0, x1: w, y1: h }]
    : [{ x0: 0, y0: 0, x1: w, y1: at }, { x0: 0, y0: at, x1: w, y1: h }];
}

function layout(width: number, height: number, k: {
  blocks: number; minSide: number; seed: number }): Block[] {
  const rand = rng(k.seed);
  let list: Block[] = [{ x0: 0, y0: 0, x1: width, y1: height }];
  for (let guard = 0; list.length < k.blocks && guard < 4000; guard++) {
    const total = list.reduce((s, b) => s + (b.x1 - b.x0) * (b.y1 - b.y0),
      0);
    let pick = rand() * total, i = 0;
    for (; i < list.length - 1; i++) {
      const b = list[i]!;
      pick -= (b.x1 - b.x0) * (b.y1 - b.y0);
      if (pick <= 0) break;
    }
    const b = list[i]!;
    const parts = split(b.x1 - b.x0, b.y1 - b.y0, k.minSide, rand);
    if (!parts) continue;
    list = [...list.slice(0, i), ...list.slice(i + 1),
      ...parts.map((p) => ({ x0: p.x0 + b.x0, y0: p.y0 + b.y0,
        x1: p.x1 + b.x0, y1: p.y1 + b.y0 }))];
  }
  return list;
}

const chroma = (c: Rgb): number => Math.max(c[0], c[1], c[2])
  - Math.min(c[0], c[1], c[2]);

/** Picks a colour for every block: the most colourful `accent` share
 * take the nearest accent, with a penalty for a colour used often so
 * a warm picture does not turn all red. The rest take the first
 * colour. */
function colourBlocks(means: Rgb[], pal: Rgb[], accent: number): number[] {
  const pick = new Array<number>(means.length).fill(0);
  const order = means.map((m, i) => i).sort((a, b) =>
    chroma(means[b]!) - chroma(means[a]!));
  const used = new Array<number>(pal.length).fill(0);
  const take = Math.round(means.length * accent);
  for (const i of order.slice(0, pal.length > 1 ? take : 0)) {
    let best = 1, bd = Infinity;
    for (let p = 1; p < pal.length; p++) {
      const q = pal[p]!, m = means[i]!;
      const d = Math.hypot(m[0] - q[0], m[1] - q[1], m[2] - q[2])
        * (1 + used[p]! * 0.5);
      if (d < bd) { bd = d; best = p; }
    }
    pick[i] = best;
    used[best]!++;
  }
  return pick;
}

export function mondrian(src: MarketingRaster,
  o: MondrianOptions = {}): StyliseResult {
  const k = { ...DEFAULTS, ...o };
  const out = copy(src), pal = k.palette.map(hex), ink = hex(k.lineColour);
  const list = layout(src.width, src.height, k);
  const marks: StyliseMark[] = [], rects: string[] = [];
  const picks = colourBlocks(list.map((b) =>
    stats(src, b.x0, b.y0, b.x1, b.y1).mean), pal, k.accent);
  list.forEach((b, n) => {
    const col = pal[picks[n]!]!;
    fillRect(out, b.x0, b.y0, b.x1, b.y1, col);
    marks.push({ kind: 'block', x: b.x0, y: b.y0, w: b.x1 - b.x0,
      h: b.y1 - b.y0 });
    rects.push(`<rect x="${b.x0}" y="${b.y0}" width="${b.x1 - b.x0}" `
      + `height="${b.y1 - b.y0}" fill="${toHex(col)}" stroke="${
        k.lineColour}" stroke-width="${k.line}"/>`);
  });
  for (const b of list) edges(out, b, k.line, ink);
  return { raster: out, svg: svgOpen(src.width, src.height, k.lineColour)
    + rects.join('') + '</svg>', marks, info: { blocks: list.length } };
}

function edges(out: MarketingRaster, b: Block, w: number, ink: Rgb): void {
  const h = w / 2;
  fillRect(out, b.x0 - h, b.y0 - h, b.x1 + h, b.y0 + h, ink);
  fillRect(out, b.x0 - h, b.y1 - h, b.x1 + h, b.y1 + h, ink);
  fillRect(out, b.x0 - h, b.y0 - h, b.x0 + h, b.y1 + h, ink);
  fillRect(out, b.x1 - h, b.y0 - h, b.x1 + h, b.y1 + h, ink);
}
