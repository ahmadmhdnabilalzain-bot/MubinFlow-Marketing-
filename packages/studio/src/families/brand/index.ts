import type { Family } from '../../family';
import { endCard } from '../../components/endcard';
import { lowerThird } from '../../components/lowerthird';
import { CASES } from './cases';

export const family: Family = {
  id: 'brand',
  title: 'Brand',
  components: [lowerThird, endCard],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
