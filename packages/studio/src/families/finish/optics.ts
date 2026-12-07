import { defineFinish } from '../../finish';
import { p } from '../../props';
import { planes, sample } from './kit';

interface Props {
  aberration: number;
  barrel: number;
}

/** Source radius (as a share of the corner distance) for an output
 * radius r: barrel pulls the edges in; the zoom keeps the corner
 * exactly on the corner, so no blank edge shows. */
export const barrelRadius = (r: number, k: number): number =>
  (r * (1 + k * r * r)) / (1 + k);

export const optics = defineFinish<Props>({
  meta: {
    id: 'optics',
    family: 'finish',
    purpose: 'A lensed picture: the edges split a little in colour '
      + '(red out, blue in) and the frame bends slightly, centre '
      + 'untouched.',
    notFor: 'Strong settings over text (colour fringes on letters), '
      + 'or any frame with a guarded logo in the corners: the logo '
      + 'is bent too, so keep the amounts small or leave it out.',
    example: { props: { aberration: 1.2, barrel: 0.02 } },
  },
  props: [
    p.num('aberration', 'Colour offset at the corners, in pixels at '
      + '1080 wide.', { min: 0, max: 3, def: 1 }),
    p.num('barrel', 'Bend of the frame, 0 to 0.06 (6 per cent).',
      { min: 0, max: 0.06, def: 0.02 }),
  ],
  apply(img, pr) {
    if (pr.aberration === 0 && pr.barrel === 0) return img;
    const { width: w, height: h, data: d } = img;
    const src = planes(img);
    const cx = (w - 1) / 2;
    const cy = (h - 1) / 2;
    const far = Math.hypot(cx, cy);
    const ab = (pr.aberration * w / 1080) / far;
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const dx = x - cx;
        const dy = y - cy;
        const r = Math.hypot(dx, dy) / far;
        const f = r > 0 ? barrelRadius(r, pr.barrel) / r : 1;
        for (let c = 0; c < 3; c++) {
          const s = f * (1 + (c - 1) * ab * r);
          d[i + c] = sample(src[c] as Float32Array, w, h,
            cx + dx * s, cy + dy * s);
        }
      }
    }
    return img;
  },
});
