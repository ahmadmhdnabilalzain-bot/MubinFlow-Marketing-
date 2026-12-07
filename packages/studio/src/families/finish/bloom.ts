import { defineFinish, type FinishImage } from '../../finish';
import { p } from '../../props';
import { SPARE_SPECS } from './spare';
import {
  blurPlane, grow, hexLinear, lum, reduce, spareGain, type Small,
  type Spare,
} from './kit';

interface Props extends Spare {
  threshold: number;
  knee: number;
  radius: number;
  intensity: number;
  tint: string;
}

const SCALES = [0.25, 0.5, 1] as const;
const WEIGHTS = [0.5, 0.3, 0.2] as const;
const DOWN = 4;

/** How much of a pixel of brightness `y` counts as light that
 * spreads: nothing below the threshold, a soft knee, then linear. */
export function excess(y: number, threshold: number, knee: number): number {
  const lo = threshold - knee;
  if (y <= lo) return 0;
  if (y >= threshold + knee) return y - threshold;
  const t = (y - lo) / (2 * knee);
  return t * t * knee;
}

/** The bright part of an image as three planes, at reduced size. */
export function brightPlanes(
  img: FinishImage, threshold: number, knee: number, spare: Spare,
): Small[] {
  const { width: w, height: h, data: d } = img;
  const out = [0, 1, 2].map(() => new Float32Array(w * h));
  for (let j = 0, i = 0; j < w * h; j++, i += 4) {
    const y = lum(d, i);
    const e = excess(y, threshold, Math.max(knee, 1e-4));
    const k = y > 0 ? e / y * spareGain(Math.floor(j / w) / h, spare) : 0;
    for (let c = 0; c < 3; c++) {
      (out[c] as Float32Array)[j] = (d[i + c] as number) * k;
    }
  }
  return out.map((pl) => reduce(pl, w, h, DOWN));
}

export const bloom = defineFinish<Props>({
  meta: {
    id: 'bloom',
    family: 'finish',
    purpose: 'Bright areas spread a soft light into their '
      + 'surroundings: a screen, glass or a metal edge feels lit.',
    notFor: 'White backgrounds (everything greys), or text that sits '
      + 'on a bright area (the glow softens its edges).',
    example: { props: { threshold: 0.75, radius: 0.05, intensity: 0.35,
      tint: '#fff1dc' } },
  },
  props: [
    p.num('threshold', 'Brightness (linear, 0 to 1) above which light '
      + 'spreads.', { min: 0.4, max: 0.95, def: 0.8 }),
    p.num('knee', 'Softness of the threshold.',
      { min: 0, max: 0.3, def: 0.1 }),
    p.num('radius', 'Widest spread, as a share of the width.',
      { min: 0.01, max: 0.1, def: 0.05 }),
    p.num('intensity', 'How much light is added back.',
      { min: 0, max: 0.8, def: 0.3 }),
    p.color('tint', 'Colour of the added light.', { def: '#ffffff' }),
    ...SPARE_SPECS,
  ],
  apply(img, pr) {
    const { width: w, height: h, data: d } = img;
    const bright = brightPlanes(img, pr.threshold, pr.knee, pr);
    const tint = hexLinear(pr.tint);
    const blurred = SCALES.map((s) => bright.map((b) => ({ w: b.w, h: b.h,
      pl: blurPlane(b.pl, b.w, b.h, Math.max(1, pr.radius * w * s / DOWN)) })));
    for (let y = 0; y < h; y++) {
      const keep = spareGain(y / h, pr);
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        for (let c = 0; c < 3; c++) {
          let add = 0;
          for (let s = 0; s < SCALES.length; s++) {
            const pl = (blurred[s] as Small[])[c] as Small;
            add += (WEIGHTS[s] as number) * grow(pl, DOWN, x, y);
          }
          d[i + c] = (d[i + c] as number)
            + add * keep * pr.intensity * 2 * (tint[c] as number);
        }
      }
    }
    return img;
  },
});
