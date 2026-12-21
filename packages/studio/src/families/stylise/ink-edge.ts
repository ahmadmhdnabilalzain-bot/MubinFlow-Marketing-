// Ink edge: outlines drawn in ink along the edges of the picture, with
// the tones optionally flattened under them, like a cel or a comic
// panel. A pure function of the frame; a flat frame has no edges.
import { defineFinish } from '../../finish';
import { p } from '../../props';
import { hexLinear } from '../finish/kit';
import { cutTone } from './posterise';

interface Props {
  threshold: number;
  width: number;
  flatten: number;
  ink: string;
  strength: number;
}

const fin = (v: number): number => (Number.isFinite(v) && v > 0 ? v : 0);

/** Display-referred copy of the three channels, one plane each. */
export function displayPlanes(
  d: Float32Array, n: number,
): Float32Array[] {
  const out = [0, 1, 2].map(() => new Float32Array(n));
  for (let k = 0; k < n; k++) {
    for (let c = 0; c < 3; c++) {
      (out[c] as Float32Array)[k] = Math.sqrt(fin(d[k * 4 + c] as number));
    }
  }
  return out;
}

/** Sobel strength of every pixel of one plane, taps `s` pixels apart
 * (read clamped to the edge); the largest of the planes goes in `out`. */
export function sobelInto(
  pl: Float32Array, w: number, h: number, s: number, out: Float32Array,
): void {
  const xs = Array.from({ length: w }, (_, x) =>
    [Math.max(0, x - s), x, Math.min(w - 1, x + s)] as const);
  for (let y = 0; y < h; y++) {
    const up = Math.max(0, y - s) * w;
    const mid = y * w;
    const dn = Math.min(h - 1, y + s) * w;
    for (let x = 0; x < w; x++) {
      const [l, c, r] = xs[x] as readonly [number, number, number];
      const gx = (pl[up + r] as number) + 2 * (pl[mid + r] as number)
        + (pl[dn + r] as number) - (pl[up + l] as number)
        - 2 * (pl[mid + l] as number) - (pl[dn + l] as number);
      const gy = (pl[dn + l] as number) + 2 * (pl[dn + c] as number)
        + (pl[dn + r] as number) - (pl[up + l] as number)
        - 2 * (pl[up + c] as number) - (pl[up + r] as number);
      const g = Math.sqrt(gx * gx + gy * gy) / 4;
      if (g > (out[mid + x] as number)) out[mid + x] = g;
    }
  }
}

/** Share of ink at a Sobel strength: 0 below the threshold, rising to
 * 1 once the strength is double the threshold (at least 0.04 more). */
export const inkShare = (g: number, threshold: number): number => {
  const t = (g - threshold) / Math.max(0.04, threshold);
  return t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t);
};

export const inkEdge = defineFinish<Props>({
  meta: {
    id: 'ink-edge',
    family: 'stylise',
    purpose: 'Draws ink outlines along the edges of the picture, and '
      + 'can flatten the tones under them: a cel or comic-panel look.',
    notFor: 'Soft, out-of-focus or very noisy footage (every speck '
      + 'becomes a line), or a width above 4 px on small text.',
    example: { props: { threshold: 0.12, width: 2, flatten: 0.6,
      ink: '#1b2a41', strength: 1 } },
  },
  props: [
    p.num('threshold', 'Edge strength below which no ink is drawn, '
      + '0 to 0.6.', { min: 0, max: 0.6, def: 0.12 }),
    p.num('width', 'Line width in pixels at 1080 wide.',
      { min: 1, max: 6, def: 2 }),
    p.num('flatten', 'Share of the tones flattened to four steps '
      + 'under the lines.', { min: 0, max: 1, def: 0.5 }),
    p.color('ink', 'Line colour.', { def: '#1b2a41' }),
    p.num('strength', 'Share of the look over the picture; 0 leaves '
      + 'the frame exactly as it was.', { min: 0, max: 1, def: 1 }),
  ],
  apply(img, pr) {
    if (!(pr.strength > 0)) return img;
    const { width: w, height: h, data: d } = img;
    const pl = displayPlanes(d, w * h);
    const s = Math.max(1, Math.round((pr.width * w) / 1080));
    const ink = hexLinear(pr.ink);
    const edge = new Float32Array(w * h);
    for (const q of pl) sobelInto(q, w, h, s, edge);
    for (let k = 0; k < w * h; k++) {
      const a = inkShare(edge[k] as number, pr.threshold);
      for (let c = 0; c < 3; c++) {
        const e = (pl[c] as Float32Array)[k] as number;
        const flat = e + (cutTone(e, 4, 0.15) - e) * pr.flatten;
        const made = flat * flat * (1 - a) + (ink[c] as number) * a;
        d[k * 4 + c] = fin(d[k * 4 + c] as number) * (1 - pr.strength)
          + made * pr.strength;
      }
    }
    return img;
  },
});
