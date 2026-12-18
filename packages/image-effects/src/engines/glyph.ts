// The glyph editor: the picture rebuilt from a grid of characters, dots,
// crosses or braille cells, with tiles, lattice, bloom, scan band and
// plain-text and SVG exports. Serves the twelve ASCII pages.
import { glow, mapPixels, mixRgb, grain, scanlines } from '../fx';
import {
  marketingGlyphAt, marketingGlyphInk, MARKETING_GLYPH_H, MARKETING_GLYPH_W,
} from '../font';
import {
  areaMean, blurPlane, clamp, hash2, luma, type MarketingRaster,
  marketingRaster, type Rgb,
} from '../raster';
import type { MarketingEngine } from './types';

const DEFAULT_RAMP = ' .:-=+*#%@';

interface Cell {
  ch: string; l: number; col: Rgb; on: boolean; subj: number;
}

/** The characters ordered by how much ink they carry, light to dark. */
export function glyphRamp(text: string): string {
  const chars = [...(text || DEFAULT_RAMP)].filter((c) => c >= ' '
    && c <= '~');
  if (chars.length === 0) return DEFAULT_RAMP;
  return [...new Set(chars)].sort((a, b) => marketingGlyphInk(a)
    - marketingGlyphInk(b)).join('');
}

/** How far each cell is from the nearest colour on the picture's
 * border, 0..1: sky and wall drop out, the subject stays. */
function subjectMask(cols: number, rows: number, cells: Rgb[]):
  Float32Array {
  const edge: Rgb[] = [];
  for (let x = 0; x < cols; x += 2) {
    edge.push(cells[x] ?? [0, 0, 0], cells[(rows - 1) * cols + x] ?? [0, 0, 0]);
  }
  for (let y = 0; y < rows; y += 2) {
    edge.push(cells[y * cols] ?? [0, 0, 0],
      cells[y * cols + cols - 1] ?? [0, 0, 0]);
  }
  const out = new Float32Array(cells.length);
  cells.forEach((c, i) => {
    let near = 9;
    for (const e of edge) {
      near = Math.min(near, Math.hypot(c[0] - e[0], c[1] - e[1],
        c[2] - e[2]));
    }
    out[i] = clamp((near - 0.03) / 0.1);
  });
  return blurPlane(out, cols, rows, 1);
}

function sampleCells(src: MarketingRaster, cols: number, rows: number):
  Rgb[] {
  const cells: Rgb[] = [];
  for (let y = 0; y < rows; y++) {
    for (let x = 0; x < cols; x++) {
      cells.push(areaMean(src, x * src.width / cols, y * src.height / rows,
        (x + 1) * src.width / cols, (y + 1) * src.height / rows));
    }
  }
  return cells;
}

export const glyphEngine: MarketingEngine = (src, p, t) => {
  const cols = Math.round(p.num('columns'));
  const cw = src.width / cols;
  const rows = Math.max(1, Math.floor(src.height / (cw * MARKETING_GLYPH_H
    / MARKETING_GLYPH_W)));
  const ch = src.height / rows;
  const ramp = glyphRamp(p.text('characterRamp'));
  const cells = sampleCells(src, cols, rows);
  const subject = p.str('lightFrom') === 'subject'
    ? subjectMask(cols, rows, cells) : null;
  const c = p.contrast(), b = p.brightness();
  const darkInk = luma(p.col('fieldColour')) > luma(p.col('ink'));
  const body = p.num('tonalBody', 0), detail = p.num('contourDetail', 0);
  const list: Cell[] = cells.map((col, i) => {
    let l = clamp((luma(col) - 0.5) * (1 + c) + 0.5 + b);
    l = l ** (1 - body * 0.5);
    if (detail > 0) l = clamp(l + detail * edgeOf(cells, i, cols) * 3);
    const subj = subject ? subject[i] ?? 0 : 1;
    l *= subj;
    if (p.on('invert') !== darkInk) l = 1 - l;
    const idx = Math.min(ramp.length - 1, Math.floor(l * ramp.length));
    return { ch: ramp[idx] ?? ' ', l, col, on: l > 0.04, subj };
  });
  const out = paint(src, p, list, { cols, rows, cw, ch, t });
  return { raster: finish(out, p), txt: textOf(list, cols, rows),
    svg: svgOf(list, cols, rows, src.width, src.height, p) };
};

/** How far a cell's tone is from its right and lower neighbours. */
function edgeOf(cells: Rgb[], i: number, cols: number): number {
  const a = luma(cells[i] ?? [0, 0, 0]);
  const r = luma(cells[i + 1] ?? cells[i] ?? [0, 0, 0]);
  const d = luma(cells[i + cols] ?? cells[i] ?? [0, 0, 0]);
  return Math.abs(a - r) + Math.abs(a - d);
}

interface Grid { cols: number; rows: number; cw: number; ch: number;
  t: number }

function colourOf(p: Parameters<MarketingEngine>[1], cell: Cell): Rgb {
  const mode = p.str('colorMode');
  if (mode === 'original') return cell.col;
  if (mode === 'duotone') return mixRgb(p.col('ink'), p.col('accent'), cell.l);
  return p.col('ink');
}

function paint(src: MarketingRaster, p: Parameters<MarketingEngine>[1],
  list: Cell[], g: Grid): MarketingRaster {
  const out = marketingRaster(src.width, src.height);
  const field = p.col('fieldColour');
  const tiles = p.num('cellTiles'), lattice = p.num('darkLattice');
  const shape = p.str('cellShape');
  const jitter = p.num('sizeJitter'), cloth = p.num('clothGrid');
  const onTiles = p.num('glyphsOnTiles', 1);
  const band = p.str('scanMode') === 'monochrome'
    ? ((g.t * 0.25) % 1) * g.rows : -99;
  return mapPixels(out, (x, y) => {
    const cx = Math.min(g.cols - 1, Math.floor(x / g.cw));
    const cy = Math.min(g.rows - 1, Math.floor(y / g.ch));
    const cell = list[cy * g.cols + cx];
    if (!cell) return field;
    const u = x / g.cw - cx, v = y / g.ch - cy;
    let col: Rgb = cell.subj < 1
      ? mixRgb(field, cell.col, (1 - cell.subj) * 0.7) : field;
    if (tiles > 0 && cell.on) {
      col = mixRgb(field, cell.col, tiles * cell.l * 0.55);
    }
    const edge = Math.min(u, 1 - u, v, 1 - v) < 0.06;
    if (lattice > 0 && edge) col = mixRgb(col, [0, 0, 0], lattice);
    if (cloth > 0 && (u < 0.08 || v < 0.08)) {
      col = mixRgb(col, [0, 0, 0], cloth * 0.5);
    }
    let k = cover(shape, cell, u, v, jitter, cx, cy);
    if (tiles > 0) k *= 1 - tiles * 0.8 * (1 - onTiles);
    const lift = 1 + Math.max(0, 1 - Math.abs(cy - band) / 2) * 0.8;
    return mixRgb(col, colourOf(p, cell), clamp(k * lift));
  });
}

function cover(shape: string, cell: Cell, u: number, v: number,
  jitter: number, cx: number, cy: number): number {
  if (!cell.on) return 0;
  const j = 1 - jitter * (((cx * 7 + cy * 13) % 10) / 10) * 0.7;
  const l = cell.l * j;
  if (shape === 'dot') {
    return Math.hypot(u - 0.5, v - 0.5) < Math.sqrt(l) * 0.5 ? 1 : 0;
  }
  if (shape === 'cross') {
    const w = 0.08 + l * 0.18, s = 0.2 + l * 0.3;
    const a = Math.abs(u - 0.5) < w && Math.abs(v - 0.5) < s;
    const d = Math.abs(v - 0.5) < w && Math.abs(u - 0.5) < s;
    return a || d ? 1 : 0;
  }
  if (shape === 'braille') {
    const dx = Math.floor(u * 2), dy = Math.floor(v * 4);
    const level = (dy * 2 + dx + 0.5) / 8;
    const cu = (dx + 0.5) / 2, cv = (dy + 0.5) / 4;
    return l > level * 0.9 && Math.hypot((u - cu) * 2, (v - cv) * 4) < 0.62
      ? 1 : 0;
  }
  const sc = 1 - jitter * hash2(cx, cy, 4) * 0.6;
  return marketingGlyphAt(cell.ch, (u - 0.5) / sc + 0.5, (v - 0.5) / sc + 0.5);
}

function finish(r: MarketingRaster, p: Parameters<MarketingEngine>[1]):
  MarketingRaster {
  let out = glow(r, Math.max(2, p.num('glow')), p.num('bloom') * 0.9
    + (p.num('glow') > 0 ? 0.35 : 0));
  out = scanlines(out, p.num('scanlines'));
  return grain(out, p.num('paperGrain'), 3);
}

function textOf(list: Cell[], cols: number, rows: number): string {
  const lines: string[] = [];
  for (let y = 0; y < rows; y++) {
    lines.push(list.slice(y * cols, (y + 1) * cols)
      .map((c) => (c.on ? c.ch : ' ')).join('').trimEnd());
  }
  return `${lines.join('\n')}\n`;
}

const esc = (s: string): string => s.replace(/&/g, '&amp;')
  .replace(/</g, '&lt;');
const css = (c: Rgb): string => `rgb(${c.map((v) => Math.round(v * 255))
  .join(',')})`;

function svgOf(list: Cell[], cols: number, rows: number, w: number,
  h: number, p: Parameters<MarketingEngine>[1]): string {
  const cw = w / cols, ch = h / rows;
  const bg = css(p.col('fieldColour'));
  const marks = list.map((c, i) => (c.on
    ? `<text x="${((i % cols) * cw).toFixed(1)}" `
      + `y="${(Math.floor(i / cols) * ch + ch * 0.8).toFixed(1)}" `
      + `fill="${css(colourOf(p, c))}">${esc(c.ch)}</text>` : ''))
    .filter(Boolean).join('\n');
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" `
    + `height="${h}" viewBox="0 0 ${w} ${h}">\n<rect width="${w}" `
    + `height="${h}" fill="${bg}"/>\n<g font-family="monospace" `
    + `font-size="${(ch * 0.9).toFixed(1)}">\n${marks}\n</g>\n</svg>\n`;
}

