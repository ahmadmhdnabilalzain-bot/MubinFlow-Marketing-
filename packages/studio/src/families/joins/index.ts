import type { Family } from '../../family';
import { dissolve } from './dissolve';
import { whipBlurPush } from './whip';
import { shapeWipe } from './shape-wipe';
import { zoomThrough } from './zoom-through';
import { coverRevealSlide } from './cover-reveal';
import { flashAndLeak } from './flash-leak';
import { lumaMatteWipe } from './luma-matte';
import { shapeMatch } from './shape-match';

export const family: Family = {
  id: 'joins',
  title: 'Transitions and joins',
  components: [],
  cases: [],
  joins: [dissolve, whipBlurPush, shapeWipe, zoomThrough,
    coverRevealSlide, flashAndLeak, lumaMatteWipe, shapeMatch],
  moves: [],
  finishes: [],
};
