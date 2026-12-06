import { defineFinish } from '../../finish';
import { p } from '../../props';
import { hash3 } from './kit';

interface Props {
  at: number;
  frames: number;
  bands: number;
  shift: number;
  split: number;
  repeat: number;
  gap: number;
  spareTop: number;
  spareBottom: number;
}

/** Which burst (0 to repeat - 1) a frame falls in, or -1: clean. */
export function burstOf(pr: Props, frame: number): number {
  for (let k = 0; k < pr.repeat; k++) {
    const from = pr.at + k * (pr.frames + pr.gap);
    if (frame >= from && frame < from + pr.frames) return k;
  }
  return -1;
}

interface Band {
  y0: number;
  y1: number;
  dx: number;
}

/** The bands of one glitch frame, from the seed and the frame: hard
 * steps, no easing. Bands avoid the spared rows at top and bottom. */
export function bandsOf(
  pr: Props, w: number, h: number, frame: number, seed: number,
): Band[] {
  const lo = Math.round(pr.spareTop * h);
  const hi = Math.round((1 - pr.spareBottom) * h);
  const out: Band[] = [];
  for (let b = 0; b < pr.bands; b++) {
    const r = (n: number): number => hash3(seed + b * 31, frame, n);
    const len = Math.max(2, Math.round((0.01 + r(1) * 0.05) * h));
    const y0 = Math.round(lo + r(2) * Math.max(0, hi - lo - len));
    if (y0 + len > hi) continue;
    const sign = r(3) < 0.5 ? -1 : 1;
    const dx = Math.round(sign * (0.3 + 0.7 * r(4)) * pr.shift * w);
    out.push({ y0, y1: y0 + len, dx });
  }
  return out;
}

export const glitch = defineFinish<Props>({
  meta: {
    id: 'glitch',
    family: 'finish',
    purpose: 'A short digital break of 3 to 6 frames: bands of the '
      + 'picture slip sideways, red and blue part, then it is clean.',
    notFor: 'Calm brands, text that must be read during the burst, or '
      + 'anything that flashes: bands only move and part, they do not '
      + 'brighten. Cannot exclude one layer: spare rows instead.',
    example: { from: 90, to: 110, props: { at: 92, frames: 4,
      bands: 6, shift: 0.05, split: 8, repeat: 1, spareTop: 0.2,
      spareBottom: 0.3 } },
  },
  props: [
    p.int('at', 'First frame of the first burst.',
      { min: 0, max: 100000 }),
    p.int('frames', 'Length of a burst, 3 to 6 frames.',
      { min: 3, max: 6, def: 4 }),
    p.int('bands', 'Bands that slip.', { min: 3, max: 12, def: 6 }),
    p.num('shift', 'Largest slip as a share of the width.',
      { min: 0.02, max: 0.08, def: 0.05 }),
    p.num('split', 'Red and blue part by this many pixels in a band.',
      { min: 4, max: 16, def: 8 }),
    p.int('repeat', 'Bursts: 1 or 2.', { min: 1, max: 2, def: 1 }),
    p.int('gap', 'Clean frames between two bursts.',
      { min: 3, max: 30, def: 8 }),
    p.num('spareTop', 'Share of the height kept clean at the top.',
      { min: 0, max: 0.5, def: 0 }),
    p.num('spareBottom', 'Share of the height kept clean at the '
      + 'bottom (a logo, a price).', { min: 0, max: 0.5, def: 0 }),
  ],
  check: (pr) => (pr.spareTop + pr.spareBottom > 0.8
    ? ['spareTop and spareBottom leave no room for the bands'] : []),
  apply(img, pr, env) {
    if (burstOf(pr, env.frame) < 0) return img;
    const { width: w, height: h, data: d } = img;
    const split = Math.round(pr.split * w / 1080);
    for (const b of bandsOf(pr, w, h, env.frame, env.seed)) {
      for (let y = b.y0; y < b.y1; y++) {
        const row = Float32Array.from(d.subarray(y * w * 4, (y + 1) * w * 4));
        const dark = (y & 3) === 0 ? 0.92 : 1;
        for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
          for (let c = 0; c < 3; c++) {
            const sx = x - b.dx - (c - 1) * split;
            const m = ((sx % w) + w) % w;
            d[i + c] = (row[m * 4 + c] as number) * dark;
          }
        }
      }
    }
    return img;
  },
});
