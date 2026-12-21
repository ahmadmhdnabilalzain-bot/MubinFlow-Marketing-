// The burn mask: a coarse grid of 0 to 1, where 1 means "colour shows".
// The pointer burns a soft disc into it; leaving clears it whole.
export interface BurnMask {
  readonly cols: number;
  readonly rows: number;
  readonly cells: Float32Array;
  /** Burns a soft disc at (x, y) in raster px; radius in raster px. */
  burn: (x: number, y: number, radius: number) => void;
  /** Burns along the segment so a fast swipe leaves no gaps. */
  burnLine: (x0: number, y0: number, x1: number, y1: number,
    radius: number) => void;
  /** Everything back to the veil. */
  clear: () => void;
  /** Mean of the grid: how much of the picture is colour. */
  coverage: () => number;
  /** Bilinear value at a raster pixel. */
  at: (x: number, y: number) => number;
}

export function makeBurnMask(width: number, height: number,
  step = 4): BurnMask {
  const cols = Math.max(1, Math.ceil(width / step));
  const rows = Math.max(1, Math.ceil(height / step));
  const cells = new Float32Array(cols * rows);
  const burn = (x: number, y: number, radius: number) => {
    const cx = x / step, cy = y / step, r = Math.max(0.5, radius / step);
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(cols - 1,
      Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(rows - 1,
      Math.ceil(cy + r));
    for (let j = y0; j <= y1; j++) for (let i = x0; i <= x1; i++) {
      const d = Math.hypot(i + 0.5 - cx, j + 0.5 - cy) / r;
      if (d >= 1) continue;
      const k = 1 - d * d * (3 - 2 * d); // smoothstep falloff
      const idx = j * cols + i;
      cells[idx] = Math.max(cells[idx]!, k);
    }
  };
  const at = (x: number, y: number): number => {
    const gx = Math.min(cols - 1, Math.max(0, x / step - 0.5));
    const gy = Math.min(rows - 1, Math.max(0, y / step - 0.5));
    const i = Math.floor(gx), j = Math.floor(gy);
    const i2 = Math.min(cols - 1, i + 1), j2 = Math.min(rows - 1, j + 1);
    const fx = gx - i, fy = gy - j;
    const a = cells[j * cols + i]! * (1 - fx) + cells[j * cols + i2]! * fx;
    const b = cells[j2 * cols + i]! * (1 - fx) + cells[j2 * cols + i2]! * fx;
    return a * (1 - fy) + b * fy;
  };
  return {
    cols, rows, cells, burn, at,
    burnLine(x0, y0, x1, y1, radius) {
      const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)
        / Math.max(1, radius / 2)));
      for (let k = 0; k <= n; k++) {
        burn(x0 + (x1 - x0) * k / n, y0 + (y1 - y0) * k / n, radius);
      }
    },
    clear() { cells.fill(0); },
    coverage() {
      let s = 0;
      for (let i = 0; i < cells.length; i++) s += cells[i]!;
      return s / cells.length;
    },
  };
}

/** Writes colour-over-veil into `out`, from the mask. Pure, per pixel. */
export function blendBurn(out: Uint8ClampedArray, colour: Uint8ClampedArray,
  veil: Uint8ClampedArray, mask: BurnMask, width: number, height: number,
  box?: { x0: number; y0: number; x1: number; y1: number }): void {
  const b = box ?? { x0: 0, y0: 0, x1: width - 1, y1: height - 1 };
  for (let y = Math.max(0, b.y0); y <= Math.min(height - 1, b.y1); y++) {
    for (let x = Math.max(0, b.x0); x <= Math.min(width - 1, b.x1); x++) {
      const i = (y * width + x) * 4, m = mask.at(x, y);
      for (let c = 0; c < 3; c++) {
        out[i + c] = veil[i + c]! + (colour[i + c]! - veil[i + c]!) * m;
      }
      out[i + 3] = 255;
    }
  }
}
