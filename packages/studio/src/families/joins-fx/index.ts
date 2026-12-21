import type { Family } from '../../family';
import { ripple } from './ripple';
import { liquid } from './liquid';
import { slices } from './slices';
import { iris } from './iris';
import { checker } from './checker';

export { FX_CASES } from './cases';

export const family: Family = {
  id: 'joins-fx',
  title: 'Filter-built transitions',
  components: [],
  cases: [],
  joins: [ripple, liquid, slices, iris, checker],
  moves: [],
  finishes: [],
};
