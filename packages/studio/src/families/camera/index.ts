import type { Family } from '../../family';
import { push } from './push';

export const family: Family = {
  id: 'camera',
  title: 'Camera and depth',
  components: [],
  cases: [],
  joins: [],
  moves: [push],
  finishes: [],
};
