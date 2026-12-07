import type { Family } from '../../family';
import { CASES } from './cases';
import { badge } from './badge';
import { callout } from './callout';
import { chart } from './chart';
import { counter } from './counter';
import { strokeDraw } from './stroke';

export const family: Family = {
  id: 'graphics',
  title: 'Graphics and data',
  components: [strokeDraw, chart, callout, badge, counter],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
