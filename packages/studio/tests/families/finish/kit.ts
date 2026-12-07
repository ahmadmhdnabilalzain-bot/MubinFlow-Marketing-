// Small images for the finish tests: flat, a disc, a gradient.
import type { FinishImage } from '../../../src/finish';

export const env = (frame = 0, w = 64, h = 64) => ({ frame, fps: 30,
  seed: 12345, canvas: { width: w, height: h, fps: 30, frames: 300 } });

export const flat = (w: number, h: number, v = 0.5): FinishImage => {
  const data = new Float32Array(w * h * 4).fill(v);
  for (let i = 3; i < data.length; i += 4) data[i] = 1;
  return { width: w, height: h, data };
};

/** A bright disc (radius r) at the centre on a dark ground. */
export function disc(w: number, h: number, r: number, bg = 0.02,
  fg = 1): FinishImage {
  const img = flat(w, h, bg);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (Math.hypot(x - w / 2, y - h / 2) <= r) {
        const i = (y * w + x) * 4;
        img.data[i] = fg;
        img.data[i + 1] = fg;
        img.data[i + 2] = fg;
      }
    }
  }
  return img;
}

export const at = (i: FinishImage, x: number, y: number, c = 0): number =>
  i.data[(y * i.width + x) * 4 + c] as number;

export const mean = (i: FinishImage, c = 0): number => {
  let s = 0;
  for (let j = c; j < i.data.length; j += 4) s += i.data[j] as number;
  return s / (i.data.length / 4);
};

export const clone = (i: FinishImage): FinishImage =>
  ({ ...i, data: Float32Array.from(i.data) });

export const same = (a: FinishImage, b: FinishImage): boolean =>
  a.data.every((v, k) => v === b.data[k]);
