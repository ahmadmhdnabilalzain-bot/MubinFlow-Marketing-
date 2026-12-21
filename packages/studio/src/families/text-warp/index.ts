import type { Family } from '../../family';
import { textWarp } from './text-warp';
import { CASES } from './cases';

export const family: Family = {
  id: 'text-warp',
  title: 'Warped type',
  components: [textWarp],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
