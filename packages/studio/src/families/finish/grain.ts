import { defineFinish } from '../../finish';
import { p } from '../../props';
import { hash3 } from './kit';

interface Props {
  amount: number;
  size: number;
  chroma: number;
  response: number;
  renew: number;
}

/** Roughly Gaussian noise, mean 0, standard deviation 1, from a hash. */
const gauss = (x: number, y: number, n: number): number =>
  (hash3(x, y, n) + hash3(x + 7919, y, n) + hash3(x, y + 104729, n)
    - 1.5) * 2;

/** Noise at a point of a lattice `size` pixels apart, blended
 * bilinearly, so grain bigger than a pixel is soft, not blocky. */
function field(x: number, y: number, size: number, n: number): number {
  if (size <= 1) return gauss(x, y, n);
  const gx = x / size;
  const gy = y / size;
  const x0 = Math.floor(gx);
  const y0 = Math.floor(gy);
  const tx = gx - x0;
  const ty = gy - y0;
  const a = gauss(x0, y0, n) * (1 - tx) + gauss(x0 + 1, y0, n) * tx;
  const b = gauss(x0, y0 + 1, n) * (1 - tx) + gauss(x0 + 1, y0 + 1, n) * tx;
  const v = a * (1 - ty) + b * ty;
  const k = (1 - tx) ** 2 + tx ** 2;
  const m = (1 - ty) ** 2 + ty ** 2;
  return v / Math.sqrt(k * m);
}

export const grain = defineFinish<Props>({
  meta: {
    id: 'grain',
    family: 'finish',
    purpose: 'Fine film grain, new on every frame and made from the '
      + 'frame number: it removes the smooth digital look and hides '
      + 'banding in gradients.',
    notFor: 'Amounts above 6 per cent (dirty), or a still picture '
      + 'that should stay still (grain renews on every frame).',
    example: { props: { amount: 0.03, size: 1.2, chroma: 0.15 } },
  },
  props: [
    p.num('amount', 'Strength as a share of the tone range: 0.02 to '
      + '0.04 is film.', { min: 0, max: 0.08, def: 0.03 }),
    p.num('size', 'Grain size in pixels at 1080 wide.',
      { min: 1, max: 3, def: 1.2 }),
    p.num('chroma', 'Share of the grain that carries colour.',
      { min: 0, max: 0.4, def: 0.12 }),
    p.num('response', 'How much less the shadows and highlights get '
      + 'than the mid-tones, 0 to 1.', { min: 0, max: 1, def: 0.6 }),
    p.int('renew', 'Frames before the grain is new again: 1 or 2.',
      { min: 1, max: 2, def: 1 }),
  ],
  apply(img, pr, env) {
    const { width: w, height: h, data: d } = img;
    const n = Math.floor(env.frame / pr.renew) * 7 + env.seed % 100003;
    const s = pr.size * (w / 1080);
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const mono = field(x, y, s, n);
        for (let c = 0; c < 3; c++) {
          const e = Math.sqrt(Math.max(0, d[i + c] as number));
          const wt = 1 - pr.response * (1 - 4 * e * (1 - e));
          const z = (1 - pr.chroma) * mono
            + pr.chroma * field(x, y, s, n + 31 * (c + 1));
          const a = pr.amount * wt;
          const v = e + z * a;
          d[i + c] = Math.max(0, v * v - a * a);
        }
      }
    }
    return img;
  },
});
