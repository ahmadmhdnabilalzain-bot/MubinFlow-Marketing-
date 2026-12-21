// Ripple: both pictures are bent by the same seeded water noise,
// which swells to a peak in the middle of the window and is flat at
// both ends, while the new picture fades in over the old one.
import type { FilterPrimitive } from '../../box';
import { defineJoin } from '../../join';
import { ease, clamp } from '../../easing';
import { p } from '../../props';
import { fx, inside, RAISE } from '../joins/kit';

interface Props {
  seed: number;
  amplitude: number;
  scale: number;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'linear';
}

/** 0 at both ends of the window, 1 in the middle. */
export const swell = (t: number): number =>
  fx(Math.sin(Math.PI * clamp(t, 0, 1)));

/** Smooth step from 0 at a to 1 at b. */
export function smooth(a: number, b: number, t: number): number {
  const x = clamp((t - a) / (b - a), 0, 1);
  return x * x * (3 - 2 * x);
}

/** The filter that bends a picture by a noise: none when flat, so the
 * picture at the ends of the window is the picture itself. */
export function warp(
  freq: string, octaves: number, seed: number, shift: number,
): FilterPrimitive[] {
  if (shift < 0.05) return [];
  return [
    { name: 'feTurbulence', attrs: { type: 'fractalNoise',
      baseFrequency: freq, numOctaves: octaves, seed: Math.round(seed),
      result: 'n' } },
    { name: 'feDisplacementMap', attrs: { in: 'SourceGraphic', in2: 'n',
      scale: shift, xChannelSelector: 'R', yChannelSelector: 'G' } },
  ];
}

/** Bending reads past the picture edge as empty pixels; growing the
 * picture by the largest shift pushes them out of the frame. */
export const margin = (shift: number, min: number): number =>
  Math.ceil((1 + shift / min) * 1e3) / 1e3;

export const ripple = defineJoin<Props>({
  meta: {
    id: 'ripple',
    family: 'joins-fx',
    purpose: 'The picture ripples like water seen through a surface: '
      + 'both clips are bent by the same seeded noise, the bend swells '
      + 'to a peak mid-window and settles, and the new clip fades in '
      + 'behind it. Good for a pool, a fountain, a sea view or a '
      + 'reflection leading to the next place.',
    notFor: 'Text on screen through the window (the bend breaks '
      + 'letters; hold text off screen), a calm brand that wants a '
      + 'plain dissolve, or a tall amplitude over a fine pattern.',
    example: { at: 90, frames: 18, props: { seed: 5, amplitude: 70,
      scale: 1, ease: 'sineInOut' } },
  },
  props: [
    p.int('seed', 'Seed of the water: the same seed is the same ripples.',
      { min: 0, max: 9999, def: 5 }),
    p.num('amplitude', 'Largest bend in pixels, at the middle of the '
      + 'window.', { min: 10, max: 160, def: 70 }),
    p.num('scale', 'Size of the ripples against the frame; larger is '
      + 'broader waves.', { min: 0.5, max: 2.5, def: 1 }),
    p.oneOf('ease', 'Curve of the fade between the pictures.',
      ['standard', 'decelerate', 'sineInOut', 'linear'], 'sineInOut'),
  ],
  check(pr, env) {
    return env.frames < 12 || env.frames > 36
      ? ['frames must be 12 to 36 for a ripple'] : [];
  },
  apply(pr, t, env) {
    const shift = fx(pr.amplitude * swell(t));
    const s = 1 / pr.scale;
    const freq = `${fx(0.004 * s)} ${fx(0.02 * s)}`;
    const filters = warp(freq, 2, pr.seed, shift);
    const min = Math.min(env.canvas.width, env.canvas.height);
    const grow = filters.length ? `scale(${margin(shift, min)})` : '';
    const mix = fx(smooth(0.2, 0.8, ease(pr.ease, t)));
    return {
      out: { style: grow ? { transform: grow } : {}, filters },
      in: { style: { opacity: mix, ...(grow ? { transform: grow } : {}),
        ...(inside(t) ? { zIndex: RAISE } : {}) }, filters },
    };
  },
});
