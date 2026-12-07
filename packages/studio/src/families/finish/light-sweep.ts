import { defineFinish } from '../../finish';
import { p } from '../../props';
import { ease, EASE_NAMES, type EaseName } from '../../core';
import { clamp01, hexLinear, lum } from './kit';

interface Props {
  at: number;
  duration: number;
  width: number;
  angle: number;
  strength: number;
  follows: number;
  tint: string;
  ease: string;
}

/** Band profile: 1 at the centre, 0 at `half` away, smooth between. */
export const bandProfile = (u: number, half: number): number => {
  const t = 1 - Math.min(1, Math.abs(u) / half);
  return t * t * (3 - 2 * t);
};

/** Where the band centre is along the sweep direction, in pixels
 * from the first corner to past the last, for progress 0 to 1. */
export const bandCentre = (
  prog: number, length: number, half: number,
): number => -half + prog * (length + 2 * half);

export const lightSweep = defineFinish<Props>({
  meta: {
    id: 'light-sweep',
    family: 'finish',
    purpose: 'One soft band of light crosses the picture and lights '
      + 'what is bright in it (a product, metal, glass, a logo plate), '
      + 'then is gone before the hold.',
    notFor: 'Loops, faces, or a sweep brighter than the picture\'s own '
      + 'highlights (it reads as a flash). It cannot be clipped to one '
      + 'object: it follows the picture\'s brightness instead.',
    example: { from: 60, to: 80, props: { at: 62, duration: 16,
      width: 0.22, angle: 28, strength: 0.28, follows: 0.8,
      tint: '#fff6e6' } },
  },
  props: [
    p.int('at', 'First frame of the sweep (a frame of the piece).',
      { min: 0, max: 100000 }),
    p.int('duration', 'Frames the band takes to cross: 12 to 18.',
      { min: 6, max: 60, def: 16 }),
    p.num('width', 'Band width as a share of the frame diagonal.',
      { min: 0.08, max: 0.4, def: 0.2 }),
    p.num('angle', 'Tilt of the band from vertical, in degrees.',
      { min: 10, max: 60, def: 28 }),
    p.num('strength', 'Light added at the centre of the band.',
      { min: 0, max: 0.5, def: 0.25 }),
    p.num('follows', 'How much the light only lands on bright parts: '
      + '0 lights everything, 1 only the highlights.',
    { min: 0, max: 1, def: 0.7 }),
    p.color('tint', 'Colour of the light.', { def: '#ffffff' }),
    p.ease('ease', 'Curve of the crossing.', 'sineInOut'),
  ],
  check: (pr) => (EASE_NAMES.includes(pr.ease as EaseName) ? []
    : [`ease "${pr.ease}" is not a known curve`]),
  apply(img, pr, env) {
    const prog = (env.frame - pr.at) / pr.duration;
    if (prog < 0 || prog > 1) return img;
    const { width: w, height: h, data: d } = img;
    const a = (pr.angle * Math.PI) / 180;
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    const half = (pr.width * Math.hypot(w, h)) / 2;
    const length = Math.abs(w * ux) + Math.abs(h * uy);
    const c = bandCentre(ease(pr.ease as EaseName, prog), length, half);
    const tint = hexLinear(pr.tint);
    const base = ux < 0 ? w * -ux : 0;
    for (let y = 0; y < h; y++) {
      for (let x = 0, i = y * w * 4; x < w; x++, i += 4) {
        const u = x * ux + y * uy + base - c;
        if (Math.abs(u) >= half) continue;
        const t = clamp01((lum(d, i) - 0.01) / 0.35);
        const lit = t * t * (3 - 2 * t);
        const k = pr.strength * bandProfile(u, half)
          * (1 - pr.follows + pr.follows * lit);
        for (let ch = 0; ch < 3; ch++) {
          d[i + ch] = (d[i + ch] as number) * (1 + 2 * k)
            + 0.5 * k * (tint[ch] as number);
        }
      }
    }
    return img;
  },
});
