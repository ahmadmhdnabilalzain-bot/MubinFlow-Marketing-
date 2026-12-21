// Finds the blobs worth tracking: the regions of the picture that stand
// out from the rest, by grouping the cells whose colour is far from the
// picture's own average.
import type { MarketingRaster } from '@payroll/marketing-image-effects';
import { luma, stats } from './kit';

export interface Blob {
  x: number;
  y: number;
  w: number;
  h: number;
  cx: number;
  cy: number;
  /** 0..1, how strongly the blob stands out. */
  score: number;
}

export interface BlobOptions {
  count: number;
  /** Cell size in pixels. */
  cell: number;
  /** Stand-out value (0..1) a cell needs; set it to skip coverage. */
  threshold?: number;
  /** Share of cells to keep when no threshold is given. */
  coverage: number;
  minCells: number;
}

function standOut(src: MarketingRaster, cell: number):
  { v: Float32Array; cols: number; rows: number } {
  const cols = Math.ceil(src.width / cell), rows = Math.ceil(src.height
    / cell);
  const all = stats(src, 0, 0, src.width, src.height).mean;
  const v = new Float32Array(cols * rows);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const m = stats(src, c * cell, r * cell, (c + 1) * cell,
        (r + 1) * cell).mean;
      v[r * cols + c] = Math.abs(luma(m) - luma(all)) * 0.7
        + (Math.abs(m[0] - all[0]) + Math.abs(m[1] - all[1])
          + Math.abs(m[2] - all[2])) * 0.3;
    }
  }
  return { v, cols, rows };
}

function cutoff(v: Float32Array, o: BlobOptions): number {
  if (o.threshold !== undefined) return o.threshold;
  const sorted = Array.from(v).sort((a, b) => b - a);
  return sorted[Math.max(0, Math.floor(sorted.length * o.coverage) - 1)]
    ?? 1;
}

export function findBlobs(src: MarketingRaster, o: BlobOptions): Blob[] {
  const { v, cols, rows } = standOut(src, o.cell);
  const cut = cutoff(v, o), seen = new Uint8Array(v.length);
  const found: Blob[] = [];
  for (let s = 0; s < v.length; s++) {
    if (seen[s] || (v[s] ?? 0) < cut || (v[s] ?? 0) <= 0) continue;
    const b = grow(v, seen, cols, rows, s, cut);
    if (b.n >= o.minCells) found.push(toBlob(b, o.cell, src));
  }
  return found.sort((a, b) => b.score - a.score).slice(0, o.count);
}

interface Grown { n: number; c0: number; c1: number; r0: number;
  r1: number; sx: number; sy: number; sw: number }

function grow(v: Float32Array, seen: Uint8Array, cols: number,
  rows: number, start: number, cut: number): Grown {
  const g: Grown = { n: 0, c0: cols, c1: 0, r0: rows, r1: 0, sx: 0, sy: 0,
    sw: 0 };
  const stack = [start];
  seen[start] = 1;
  while (stack.length) {
    const i = stack.pop()!, c = i % cols, r = Math.floor(i / cols);
    const w = v[i] ?? 0;
    g.n++; g.sw += w; g.sx += c * w; g.sy += r * w;
    g.c0 = Math.min(g.c0, c); g.c1 = Math.max(g.c1, c);
    g.r0 = Math.min(g.r0, r); g.r1 = Math.max(g.r1, r);
    for (let dr = -1; dr <= 1; dr++) {
      for (let dc = -1; dc <= 1; dc++) {
        const nc = c + dc, nr = r + dr, j = nr * cols + nc;
        if (nc < 0 || nr < 0 || nc >= cols || nr >= rows || seen[j]) {
          continue;
        }
        if ((v[j] ?? 0) >= cut) { seen[j] = 1; stack.push(j); }
      }
    }
  }
  return g;
}

function toBlob(g: Grown, cell: number, src: MarketingRaster): Blob {
  const x = g.c0 * cell, y = g.r0 * cell;
  const w = Math.min(src.width, (g.c1 + 1) * cell) - x;
  const h = Math.min(src.height, (g.r1 + 1) * cell) - y;
  return { x, y, w, h,
    cx: (g.sx / g.sw + 0.5) * cell, cy: (g.sy / g.sw + 0.5) * cell,
    score: Math.min(1, g.sw / g.n * 2) };
}
