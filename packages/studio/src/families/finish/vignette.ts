import { defineFinish } from '../../finish';
import { p } from '../../props';

interface Props {
  amount: number;
  radius: number;
  feather: number;
}

const smooth = (t: number): number => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** Gain at distance d from the centre, as a share of the distance to
 * a corner: 1 inside `radius`, falling to 1 - amount over `feather`. */
export const vignetteGain = (pr: Props, d: number): number =>
  1 - pr.amount * smooth((d - pr.radius) / pr.feather);

export const vignette = defineFinish<Props>({
  meta: {
    id: 'vignette',
    family: 'finish',
    purpose: 'Darkens the corners in linear light, smoothly, to hold '
      + 'the eye on the middle of the frame.',
    notFor: 'Hiding a badly framed picture, or a strong dark ring '
      + '(keep amount modest: text near the edges loses contrast).',
    example: { props: { amount: 0.45, radius: 0.55, feather: 0.5 } },
  },
  props: [
    p.num('amount', 'Light removed at the very corner, 0 to 1.',
      { min: 0, max: 1, def: 0.4 }),
    p.num('radius', 'Distance from the centre, as a share of the way '
      + 'to a corner, inside which nothing changes.',
    { min: 0, max: 1.2, def: 0.55 }),
    p.num('feather', 'Distance over which the darkening builds up.',
      { min: 0.05, max: 2, def: 0.5 }),
  ],
  apply(img, pr) {
    const { width: w, height: h, data } = img;
    const cx = (w - 1) / 2;
    const cy = (h - 1) / 2;
    const far = Math.hypot(cx, cy);
    const dx2 = Float64Array.from({ length: w }, (_, x) =>
      ((x - cx) / far) ** 2);
    for (let y = 0; y < h; y++) {
      const dy2 = ((y - cy) / far) ** 2;
      let i = y * w * 4;
      for (let x = 0; x < w; x++, i += 4) {
        const g = vignetteGain(pr, Math.sqrt((dx2[x] as number) + dy2));
        data[i] = (data[i] as number) * g;
        data[i + 1] = (data[i + 1] as number) * g;
        data[i + 2] = (data[i + 2] as number) * g;
      }
    }
    return img;
  },
});
