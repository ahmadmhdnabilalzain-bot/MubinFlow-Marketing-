// Recursive grid: the picture is cut into four, and every quarter that
// still holds detail is cut again, down to a smallest cell. Each cell
// takes the mean colour of what it covers, set off by a thin gap.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import { copy, fillRect, hex, stats, svgOpen, toHex } from './kit';
import type { StyliseMark, StyliseResult } from './types';

export interface GridOptions {
  /** Smallest cell side in pixels. */
  minCell?: number;
  maxDepth?: number;
  /** Every cell is cut at least this many times. */
  minDepth?: number;
  /** Luminance spread above which a cell is cut again. */
  detail?: number;
  gap?: number;
  gapColour?: string;
}

const DEFAULTS = { minCell: 6, maxDepth: 7, minDepth: 2, detail: 0.055,
  gap: 1, gapColour: '#0e1624' };

interface Cell { x0: number; y0: number; x1: number; y1: number }

function cut(src: MarketingRaster, c: Cell, depth: number,
  k: Required<GridOptions>, leaves: Cell[]): void {
  const w = c.x1 - c.x0, h = c.y1 - c.y0;
  const small = Math.min(w, h) < k.minCell * 2 || depth >= k.maxDepth;
  const busy = depth < k.minDepth
    || stats(src, c.x0, c.y0, c.x1, c.y1).spread > k.detail;
  if (small || !busy) { leaves.push(c); return; }
  const mx = c.x0 + Math.floor(w / 2), my = c.y0 + Math.floor(h / 2);
  for (const q of [
    { x0: c.x0, y0: c.y0, x1: mx, y1: my },
    { x0: mx, y0: c.y0, x1: c.x1, y1: my },
    { x0: c.x0, y0: my, x1: mx, y1: c.y1 },
    { x0: mx, y0: my, x1: c.x1, y1: c.y1 }]) {
    cut(src, q, depth + 1, k, leaves);
  }
}

export function recursiveGrid(src: MarketingRaster,
  o: GridOptions = {}): StyliseResult {
  const k = { ...DEFAULTS, ...o } as Required<GridOptions>;
  const out = copy(src), line = hex(k.gapColour);
  fillRect(out, 0, 0, src.width, src.height, line);
  const leaves: Cell[] = [];
  cut(src, { x0: 0, y0: 0, x1: src.width, y1: src.height }, 0, k, leaves);
  const marks: StyliseMark[] = [];
  const rects: string[] = [];
  for (const c of leaves) {
    const m = stats(src, c.x0, c.y0, c.x1, c.y1).mean;
    const g = k.gap / 2;
    fillRect(out, c.x0 + g, c.y0 + g, c.x1 - g, c.y1 - g, m);
    marks.push({ kind: 'cell', x: c.x0, y: c.y0, w: c.x1 - c.x0,
      h: c.y1 - c.y0 });
    rects.push(`<rect x="${c.x0 + g}" y="${c.y0 + g}" width="${c.x1 - c.x0
      - k.gap}" height="${c.y1 - c.y0 - k.gap}" fill="${toHex(m)}"/>`);
  }
  const svg = svgOpen(src.width, src.height, k.gapColour) + rects.join('')
    + '</svg>';
  return { raster: out, svg, marks, info: { cells: leaves.length } };
}
