// How different two frames are: the share of pixels that differ by
// more than a few levels, and the mean difference in levels.
import { rgbBytes } from '../media';

export interface FrameDiff {
  /** Share of pixels with any channel off by more than 8 levels. */
  share: number;
  mean: number;
  max: number;
}

export async function diffPngs(a: Buffer, b: Buffer): Promise<FrameDiff> {
  if (a.equals(b)) return { share: 0, mean: 0, max: 0 };
  const [x, y] = await Promise.all([rgbBytes(a, null), rgbBytes(b, null)]);
  const px = Math.floor(Math.min(x.length, y.length) / 3);
  let over = 0;
  let sum = 0;
  let max = 0;
  for (let i = 0; i < px; i++) {
    let worst = 0;
    for (let c = 0; c < 3; c++) {
      const d = Math.abs((x[i * 3 + c] ?? 0) - (y[i * 3 + c] ?? 0));
      sum += d;
      if (d > worst) worst = d;
    }
    if (worst > 8) over += 1;
    if (worst > max) max = worst;
  }
  return { share: over / Math.max(1, px), mean: sum / Math.max(1, px * 3),
    max };
}

/** Length, in pixels, of the edge of a bright shape on a dark field
 * along the middle row: the widest run of intermediate grey. Used to
 * show that blur lengthens a moving edge. */
export function edgeRamp(gray: Uint8Array, w: number, row: number): number {
  let widest = 0;
  let run = 0;
  for (let x = 0; x < w; x++) {
    const v = gray[row * w + x] ?? 0;
    if (v > 12 && v < 243) { run += 1; widest = Math.max(widest, run); }
    else run = 0;
  }
  return widest;
}
