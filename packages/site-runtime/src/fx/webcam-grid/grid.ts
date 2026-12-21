// The pixel grid: pure sampling and drawing. A frame is reduced to a
// few thousand cells (rgb bytes) and drawn as squares; the cells are
// the only thing kept, in memory, and are replaced every frame.
import type { Env } from "../../capabilities";

export interface GridSpec { cols: number; rows: number }
export type Cells = Uint8ClampedArray;
export interface Size { w: number; h: number }
export interface DrawOptions { gap?: number; reflect?: boolean }
export type Ctx = Pick<CanvasRenderingContext2D,
  "fillRect" | "clearRect" | "fillStyle" | "globalAlpha">;

/** Cell edge in CSS pixels: coarser on phones and weak devices. */
export const cellPx = (env: Env): number =>
  env.lowMemory || env.saveData ? 18 : env.width < 600 ? 12 : 14;

export function gridFor(width: number, cell: number): GridSpec {
  const cols = Math.min(96, Math.max(8, Math.round(width / cell)));
  return { cols, rows: Math.max(6, Math.round(cols * 3 / 4)) };
}

function average(out: Cells, o: number, rgba: Uint8ClampedArray, w: number,
  x: [number, number], y: [number, number]): void {
  let r = 0, g = 0, b = 0, n = 0;
  for (let j = y[0]; j < y[1]; j++) {
    for (let i = x[0]; i < x[1]; i++) {
      const k = (j * w + i) * 4;
      r += rgba[k]!; g += rgba[k + 1]!; b += rgba[k + 2]!; n++;
    }
  }
  out[o] = r / n; out[o + 1] = g / n; out[o + 2] = b / n;
}

/** Box-average an rgba frame down to the grid; `mirror` flips it left
 * to right, as a mirror shows the visitor. */
export function sampleGrid(rgba: Uint8ClampedArray, w: number, h: number,
  spec: GridSpec, mirror = true): Cells {
  const out = new Uint8ClampedArray(spec.cols * spec.rows * 3);
  const edge = (i: number, n: number, total: number): [number, number] => {
    const a = Math.floor(i * total / n);
    return [a, Math.max(a + 1, Math.floor((i + 1) * total / n))];
  };
  for (let r = 0; r < spec.rows; r++) {
    for (let c = 0; c < spec.cols; c++) {
      const from = mirror ? spec.cols - 1 - c : c;
      average(out, (r * spec.cols + c) * 3, rgba, w,
        edge(from, spec.cols, w), edge(r, spec.rows, h));
    }
  }
  return out;
}

/** The last picture laid onto a new grid (a resize between two
 * frames, or while a snapshot is held): each new cell takes the old
 * cell it covers, so the picture keeps its shape. */
export function resampleCells(cells: Cells, from: GridSpec,
  to: GridSpec): Cells {
  const out = new Uint8ClampedArray(to.cols * to.rows * 3);
  if (cells.length !== from.cols * from.rows * 3) return out;
  for (let r = 0; r < to.rows; r++) {
    const fr = Math.min(from.rows - 1, Math.floor(r * from.rows / to.rows));
    for (let c = 0; c < to.cols; c++) {
      const fc = Math.min(from.cols - 1,
        Math.floor(c * from.cols / to.cols));
      const a = (fr * from.cols + fc) * 3, b = (r * to.cols + c) * 3;
      out[b] = cells[a]!; out[b + 1] = cells[a + 1]!;
      out[b + 2] = cells[a + 2]!;
    }
  }
  return out;
}

/** Posterise to a few tones per channel: the chunky pixel look. */
export function quantise(cells: Cells, levels: number): Cells {
  const top = Math.max(2, levels) - 1;
  for (let i = 0; i < cells.length; i++) {
    cells[i] = Math.round(cells[i]! / 255 * top) / top * 255;
  }
  return cells;
}

/** How many reflection rows sit under the picture. */
export const reflectRows = (rows: number): number => Math.round(rows * 0.35);

/** Reflection strength for row k of n: strongest at the edge, gone at
 * the far end. */
export function reflectionAlpha(k: number, n: number, max = 0.45): number {
  if (n <= 0 || k < 0 || k >= n) return 0;
  return max * (1 - k / n) ** 2;
}

function paint(ctx: Ctx, cells: Cells, c: number, r: number,
  cols: number, box: [number, number, number, number]): void {
  const k = (r * cols + c) * 3;
  ctx.fillStyle = `rgb(${cells[k]},${cells[k + 1]},${cells[k + 2]})`;
  ctx.fillRect(box[0], box[1], box[2], box[3]);
}

export function drawGrid(ctx: Ctx, cells: Cells, spec: GridSpec, size: Size,
  o: DrawOptions = {}): void {
  const gap = o.gap ?? 1, { cols, rows } = spec;
  const echo = o.reflect ? reflectRows(rows) : 0;
  const cw = size.w / cols, ch = size.h / (rows + echo);
  ctx.globalAlpha = 1;
  ctx.fillStyle = "#05070d";
  ctx.fillRect(0, 0, size.w, size.h);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      paint(ctx, cells, c, r, cols,
        [c * cw + gap / 2, r * ch + gap / 2, cw - gap, ch - gap]);
    }
  }
  for (let k = 0; k < echo; k++) {
    ctx.globalAlpha = reflectionAlpha(k, echo);
    for (let c = 0; c < cols; c++) {
      paint(ctx, cells, c, rows - 1 - k, cols,
        [c * cw + gap / 2, (rows + k) * ch + gap / 2, cw - gap, ch - gap]);
    }
  }
  ctx.globalAlpha = 1;
}
