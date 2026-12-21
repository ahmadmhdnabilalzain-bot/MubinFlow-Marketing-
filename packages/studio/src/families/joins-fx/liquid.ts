// Liquid: the new picture arrives through a soft blobby edge that
// spreads over the frame like a spill, built in one SVG filter from a
// seeded noise (thresholded to an alpha) with a slow warp on both
// pictures. No clock: the same seed and progress are the same pixels.
import type { FilterPrimitive } from '../../box';
import { defineJoin } from '../../join';
import { ease } from '../../easing';
import { p } from '../../props';
import { fx, inside, RAISE } from '../joins/kit';
import { margin, swell, warp } from './ripple';

interface Props {
  seed: number;
  softness: number;
  blobs: number;
  warp: number;
  ease: 'standard' | 'sineInOut' | 'linear';
}

/** Noise lies between about 0.1 and 0.9; the threshold sweeps that
 * range, widened by the edge so the ends are fully out and fully in. */
export const level = (k: number, soft: number): number =>
  0.1 + k * (0.8 + soft * 2);

/** The reveal filter for the new picture: noise, a bend, an alpha. */
export function spill(
  k: number, pr: Props, shift: number, freq: string,
): FilterPrimitive[] {
  const slope = fx(1 / (pr.softness * 2));
  const off = fx(level(k, pr.softness) * slope);
  const bend = shift < 0.05 ? [] : [{ name: 'feDisplacementMap',
    attrs: { in: 'SourceGraphic', in2: 'n', scale: shift,
      xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' } }];
  const src = bend.length ? 'd' : 'SourceGraphic';
  return [
    { name: 'feTurbulence', attrs: { type: 'fractalNoise',
      baseFrequency: freq, numOctaves: 3, seed: Math.round(pr.seed),
      result: 'n' } },
    ...bend,
    { name: 'feColorMatrix', attrs: { in: 'n', type: 'matrix',
      values: `0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 ${-slope} 0 0 0 ${off}`,
      result: 'm' } },
    { name: 'feComposite', attrs: { in: src, in2: 'm',
      operator: 'in' } },
  ];
}

export const liquid = defineJoin<Props>({
  meta: {
    id: 'liquid',
    family: 'joins-fx',
    purpose: 'The next picture spills over the frame through a soft '
      + 'liquid edge, like paint or water running in, while both '
      + 'pictures bend slightly. A luxury, hospitality or beauty '
      + 'change of scene that wants softness with motion.',
    notFor: 'Text over the edge (hold text off screen through the '
      + 'window), a brand that wants hard geometry (use shape-wipe), '
      + 'or windows shorter than 14 frames.',
    example: { at: 90, frames: 20, props: { seed: 11, softness: 0.1,
      blobs: 1, warp: 36, ease: 'standard' } },
  },
  props: [
    p.int('seed', 'Seed of the spill: the same seed is the same shape.',
      { min: 0, max: 9999, def: 11 }),
    p.num('softness', 'Width of the liquid edge, 0.04 to 0.3.',
      { min: 0.04, max: 0.3, def: 0.1 }),
    p.num('blobs', 'Size of the spill against the frame: higher is '
      + 'more, smaller blobs.', { min: 0.5, max: 3, def: 1 }),
    p.num('warp', 'Bend of the pictures in pixels at the peak.',
      { min: 0, max: 80, def: 36 }),
    p.oneOf('ease', 'Curve of the spill.', ['standard', 'sineInOut',
      'linear'], 'standard'),
  ],
  check(pr, env) {
    return env.frames < 14 || env.frames > 36
      ? ['frames must be 14 to 36 for a liquid join'] : [];
  },
  apply(pr, t, env) {
    const k = ease(pr.ease, t);
    const shift = fx(pr.warp * swell(t));
    const freq = `${fx(0.0028 * pr.blobs)}`;
    const min = Math.min(env.canvas.width, env.canvas.height);
    const grow = shift >= 0.05 ? { transform: `scale(${margin(shift, min)})` }
      : {};
    const outer = warp(freq, 3, pr.seed, shift);
    if (t <= 0) return { out: {}, in: { style: { opacity: 0 } } };
    if (t >= 1) return { out: {}, in: {} };
    return {
      out: { style: grow, filters: outer },
      in: { style: { ...grow, ...(inside(t) ? { zIndex: RAISE } : {}) },
        filters: spill(k, pr, shift, freq) },
    };
  },
});
