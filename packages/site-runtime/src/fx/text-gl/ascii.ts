// Text as ASCII: the raster is cut into a grid of cells, each cell
// takes a character from a ramp by how much ink it holds, and the
// pointer makes the characters near it boil. The words stay in the
// DOM; this is only the picture over them. Density is read from
// alpha, so shaped Arabic works as well as Latin.
export const RAMP = " .:-=+*#%@";

export function density(rgba: Uint8ClampedArray | Uint8Array, w: number,
  h: number, cols: number, rows: number): Float32Array {
  const out = new Float32Array(cols * rows);
  const cw = w / cols, ch = h / rows;
  for (let j = 0; j < rows; j++) {
    for (let i = 0; i < cols; i++) out[j * cols + i] =
      cellInk(rgba, w, h, i * cw, j * ch, cw, ch);
  }
  return out;
}

function cellInk(rgba: Uint8ClampedArray | Uint8Array, w: number, h: number,
  x0: number, y0: number, cw: number, ch: number): number {
  const xa = Math.floor(x0), xb = Math.min(w, Math.ceil(x0 + cw));
  const ya = Math.floor(y0), yb = Math.min(h, Math.ceil(y0 + ch));
  let sum = 0, n = 0;
  for (let y = ya; y < yb; y++) for (let x = xa; x < xb; x++) {
    sum += rgba[(y * w + x) * 4 + 3]! / 255; n++;
  }
  return n ? sum / n : 0;
}

// A hash in 0..1 that is the same for the same cell and tick.
export function noise(i: number, j: number, tick: number): number {
  let h = Math.imul(i + 1, 374761393) ^ Math.imul(j + 1, 668265263) ^
    Math.imul(tick + 1, 2147483647);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

export interface Pointer { x: number; y: number }

export function asciiRows(dens: Float32Array, cols: number, rows: number,
  ramp: string = RAMP, m: Pointer | null = null, k = 0,
  t = 0): string[] {
  const out: string[] = [];
  // By character, not by UTF-16 unit; an empty ramp is the default one.
  const chars = [...(ramp || RAMP)];
  const tick = Math.floor(t * 9);
  for (let j = 0; j < rows; j++) {
    let row = "";
    for (let i = 0; i < cols; i++) {
      let v = dens[j * cols + i]!;
      if (m && k > 0) v = boil(v, i / cols, j / rows, m, k, i, j, tick);
      row += chars[Math.min(chars.length - 1,
        Math.round(v * (chars.length - 1)))];
    }
    out.push(row);
  }
  return out;
}

function boil(v: number, u: number, w: number, m: Pointer, k: number,
  i: number, j: number, tick: number): number {
  const f = Math.exp(-((u - m.x) ** 2 * 2.2 + (w - m.y) ** 2 * 9) * 14) * k;
  if (f < 0.02) return v;
  const n = noise(i, j, tick);
  return Math.max(0, Math.min(1, v + (n - 0.35) * 0.9 * f));
}

export function drawAscii(ctx: CanvasRenderingContext2D, rows: string[],
  cellW: number, cellH: number, colour: string, font: string): void {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.font = font; ctx.fillStyle = colour; ctx.textBaseline = "top";
  ctx.textAlign = "left";
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const c = row[i]!;
      if (c !== " ") ctx.fillText(c, i * cellW, j * cellH);
    }
  });
}
