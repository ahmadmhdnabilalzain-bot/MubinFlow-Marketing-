import { defineFinish } from '../../finish';
import { p } from '../../props';
import {
  blurPlane, grow, hexLinear, lum, reduce, spareGain, type Spare,
} from './kit';
import { SPARE_SPECS } from './spare';
import { excess } from './bloom';

interface Props extends Spare {
  threshold: number;
  radius: number;
  strength: number;
  tint: string;
}

const DOWN = 4;
const smooth = (t: number): number => t * t * (3 - 2 * t);

export const halation = defineFinish<Props>({
  meta: {
    id: 'halation',
    family: 'finish',
    purpose: 'A soft red-orange halo around bright points and edges, '
      + 'as light does inside film: a warm, nostalgic, expensive edge.',
    notFor: 'Cool corporate or medical work, or on top of strong bloom '
      + '(the two read as a smear).',
    example: { props: { threshold: 0.8, radius: 0.02, strength: 0.25,
      tint: '#ff5a1e' } },
  },
  props: [
    p.num('threshold', 'Brightness above which an edge glows.',
      { min: 0.6, max: 0.97, def: 0.85 }),
    p.num('radius', 'Halo width as a share of the picture width.',
      { min: 0.005, max: 0.04, def: 0.02 }),
    p.num('strength', 'How much halo is added.',
      { min: 0, max: 0.5, def: 0.2 }),
    p.color('tint', 'Halo colour: red-orange is film.',
      { def: '#ff5a1e' }),
    ...SPARE_SPECS,
  ],
  apply(img, pr) {
    const { width: w, height: h, data: d } = img;
    const mask = new Float32Array(w * h);
    for (let j = 0, i = 0; j < w * h; j++, i += 4) {
      mask[j] = excess(lum(d, i), pr.threshold, 0.05)
        * spareGain(Math.floor(j / w) / h, pr);
    }
    const sm = reduce(mask, w, h, DOWN);
    sm.pl = blurPlane(sm.pl, sm.w, sm.h, Math.max(1, pr.radius * w / DOWN));
    const tint = hexLinear(pr.tint);
    for (let y = 0; y < h; y++) {
      const keep = spareGain(y / h, pr);
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const halo = keep * grow(sm, DOWN, x, y)
          * (1 - smooth(Math.min(1, lum(d, i))));
        for (let c = 0; c < 3; c++) {
          d[i + c] = (d[i + c] as number)
            + halo * pr.strength * 4 * (tint[c] as number);
        }
      }
    }
    return img;
  },
});
