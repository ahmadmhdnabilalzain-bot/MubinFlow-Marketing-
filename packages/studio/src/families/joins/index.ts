import type { Family } from '../../family';
import { dissolve } from './dissolve';
import { whipBlurPush } from './whip';
import { shapeWipe } from './shape-wipe';

export const family: Family = {
  id: 'joins',
  title: 'Transitions and joins',
  components: [],
  cases: [],
  joins: [dissolve, whipBlurPush, shapeWipe],
  moves: [],
  finishes: [],
};
