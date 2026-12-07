import { defineJoin } from '../../join';
import { ease } from '../../core';
import { p } from '../../props';
import { matteImage, MATTES, type Matte } from './matte';

interface Props {
  matte: Matte;
  seed: number;
  softness: number;
  scale: number;
  mirror: boolean;
}

export const lumaMatteWipe = defineJoin<Props>({
  meta: {
    id: 'luma-matte-wipe',
    family: 'joins',
    purpose: 'A texture decides where the next picture arrives: it '
      + 'shows first where the matte is dark and last where it is '
      + 'light, through a threshold that rises across the window. The '
      + 'mattes are made here from a seed (cloud, grain, streaks), so '
      + 'no stock matte and no licence is involved.',
    notFor: 'Text over the matte edge (hold text off screen through '
      + 'the window); a brand that wants calm (use dissolve); a matte '
      + 'that fights the picture (grain over a fine pattern).',
    example: { at: 90, frames: 16, props: { matte: 'cloud', seed: 7,
      softness: 0.14, scale: 1, mirror: false } },
  },
  props: [
    p.oneOf('matte', 'cloud (soft, organic), grain (fine) or streaks '
      + '(long, directional).', MATTES, 'cloud'),
    p.int('seed', 'Seed of the matte: the same seed is the same matte.',
      { min: 0, max: 9999, def: 7 }),
    p.num('softness', 'Width of the edge in matte brightness, 0.02 '
      + 'to 0.2.', { min: 0.02, max: 0.2, def: 0.14 }),
    p.num('scale', 'Size of the matte against the frame, 0.5 to 2.',
      { min: 0.5, max: 2, def: 1 }),
    p.bool('mirror', 'Mirror the matte across the frame, for an '
      + 'Arabic piece.', { def: false }),
  ],
  check(pr, env) {
    return env.frames < 12 || env.frames > 24
      ? ['frames must be 12 to 24 for a matte wipe'] : [];
  },
  apply(pr, t, env) {
    // Linear: the matte supplies the shape of the ease.
    const k = ease('linear', t);
    const img = matteImage(pr, k, env.canvas);
    return { out: {}, in: { style: img } };
  },
});
