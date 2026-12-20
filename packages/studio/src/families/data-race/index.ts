import type { Family } from '../../family';
import { CASES } from './cases';
import { barRace } from './race';

export const family: Family = {
  id: 'data-race',
  title: 'Data race',
  components: [barRace],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
