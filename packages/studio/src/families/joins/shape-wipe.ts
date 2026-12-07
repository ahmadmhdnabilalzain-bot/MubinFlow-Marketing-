import { defineJoin } from '../../join';
import { ease } from '../../core';
import { p } from '../../props';
import { fx } from './kit';
import { shapeMask, SHAPES, type Shape } from './shape-mask';

interface Props {
  shape: Shape;
  x: number;
  y: number;
  feather: number;
  slices: number;
  ease: 'standard' | 'decelerate' | 'sineInOut' | 'expoOut';
  settle: number;
}

export const shapeWipe = defineJoin<Props>({
  meta: {
    id: 'shape-wipe',
    family: 'joins',
    purpose: 'A geometric edge sweeps the frame and the next picture '
      + 'arrives behind it: a circle opening from a point, an iris '
      + 'closing on one, a rectangle, a clock sweep, a diagonal or '
      + 'slices. Set the origin on the product or the mark so the wipe '
      + 'has a reason.',
    notFor: 'A wipe from nowhere (put x and y on something), a wipe '
      + 'over text (hold text off screen through the window), or more '
      + 'than one hero join a piece.',
    example: { at: 90, frames: 14, props: { shape: 'circle-open',
      x: 0.5, y: 0.45, feather: 0.01, slices: 4, ease: 'standard',
      settle: 0.04 } },
  },
  props: [
    p.oneOf('shape', 'The edge: circle-open or circle-close (iris), '
      + 'rect, clock, diagonal, slices.', SHAPES, 'circle-open'),
    p.num('x', 'Origin across the frame, 0 left to 1 right.',
      { min: 0, max: 1, def: 0.5 }),
    p.num('y', 'Origin down the frame, 0 top to 1 bottom.',
      { min: 0, max: 1, def: 0.5 }),
    p.num('feather', 'Softness of the edge as a share of the frame '
      + 'width; 0 is hard.', { min: 0, max: 0.04, def: 0.008 }),
    p.int('slices', 'Bars for the slices shape.',
      { min: 2, max: 8, def: 4 }),
    p.oneOf('ease', 'Curve of the sweep.',
      ['standard', 'decelerate', 'sineInOut', 'expoOut'], 'standard'),
    p.num('settle', 'How much larger the new picture starts, as a '
      + 'share; it lands at its own size.', { min: 0, max: 0.1,
      def: 0.04 }),
  ],
  check(pr, env) {
    return env.frames < 9 || env.frames > 24
      ? ['frames must be 9 to 24 for a shape wipe'] : [];
  },
  apply(pr, t, env) {
    const k = ease(pr.ease, t);
    const mask = shapeMask(pr.shape, pr.x, pr.y, k, pr.feather,
      pr.slices, env.canvas);
    const grow = fx(1 + pr.settle * (1 - k));
    return {
      out: {},
      in: { style: { ...mask, transform: `scale(${grow})`,
        transformOrigin: `${fx(pr.x * 100)}% ${fx(pr.y * 100)}%` } },
    };
  },
});
