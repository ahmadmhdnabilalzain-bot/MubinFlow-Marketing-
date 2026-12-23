// Where the boxes of a flow diagram sit. A snake grid: the steps run
// along a row, turn down at its end and come back along the next row,
// so every step is next to the one before it and a link is always one
// straight run through the gap. Arabic mirrors the whole grid. Pure
// numbers: index.ts draws what this decides.

export interface Rect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface Place {
  /** Number of steps and columns asked for. */
  n: number;
  cols: number;
  /** The area the diagram may use (the safe zone). */
  box: Rect;
  /** Vertical centre of the diagram in the box, 0 to 1. */
  y: number;
  rtl: boolean;
  /** Canvas width over 1080: sizes are written for 1080 wide. */
  k: number;
}

/** Gap between boxes where a link runs, and the box height cap. */
export const GAP = 72;
export const MAX_H = 170;
/** Smallest box that still holds a number and a short label. */
export const MIN_W = 190;
export const MIN_H = 84;

export const colsOf = (n: number, cols: number): number =>
  Math.max(1, Math.min(cols, n));

export const rowsOf = (n: number, cols: number): number =>
  Math.ceil(n / colsOf(n, cols));

/** Column of step i: along a row one way, back along the next, then
 * mirrored when the script reads right to left. */
export function columnOf(i: number, c: number, rtl: boolean): number {
  const row = Math.floor(i / c);
  const k = i % c;
  const col = row % 2 === 0 ? k : c - 1 - k;
  return rtl ? c - 1 - col : col;
}

/** Size of one box for this place (may be below the minimum: the
 * check refuses it). */
export function sizeOf(pl: Place): { w: number; h: number; gx: number;
  gy: number } {
  const c = colsOf(pl.n, pl.cols);
  const rows = rowsOf(pl.n, pl.cols);
  const gx = GAP * pl.k;
  const gy = GAP * pl.k;
  const w = (pl.box.w - (c - 1) * gx) / c;
  const h = Math.min(MAX_H * pl.k, (pl.box.h - (rows - 1) * gy) / rows);
  return { w, h, gx, gy };
}

/** One box a step, in step order. */
export function layout(pl: Place): Rect[] {
  const c = colsOf(pl.n, pl.cols);
  const rows = rowsOf(pl.n, pl.cols);
  const { w, h, gx, gy } = sizeOf(pl);
  const total = rows * h + (rows - 1) * gy;
  const room = pl.box.h - total;
  const top = pl.box.y + Math.min(room, Math.max(0, pl.box.h * pl.y
    - total / 2));
  return Array.from({ length: pl.n }, (_, i) => ({
    x: pl.box.x + columnOf(i, c, pl.rtl) * (w + gx),
    y: top + Math.floor(i / c) * (h + gy),
    w, h,
  }));
}

const overlap = (a: Rect, b: Rect): boolean =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

/** Reasons (sentences) a layout cannot be drawn clean. */
export function crowded(pl: Place): string[] {
  const out: string[] = [];
  const { w, h } = sizeOf(pl);
  if (w < MIN_W * pl.k || h < MIN_H * pl.k) {
    out.push(`property "cols": ${pl.n} steps in ${colsOf(pl.n, pl.cols)} `
      + `column(s) leave boxes of ${Math.round(w)} x ${Math.round(h)} px; `
      + 'use fewer steps or other columns so each box can hold its label');
  }
  const rects = layout(pl);
  const bad = rects.some((a, i) => rects.some((b, j) => i < j
    && overlap(a, b)));
  if (bad) out.push('property "cols": two boxes would overlap');
  return out;
}
