import type { Family } from '../../family';
import { RECIPES } from './defs';
import { CASES } from './cases';

export const family: Family = {
  id: 'recipes',
  title: 'Recipes',
  components: RECIPES,
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
