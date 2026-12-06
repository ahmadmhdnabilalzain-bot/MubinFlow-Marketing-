import type { Family } from '../../family';
import { glow } from '../../components/glow';
import { overlay } from '../../components/overlay';
import { picture } from '../../components/picture';
import { CASES } from './cases';

export const family: Family = {
  id: 'picture',
  title: 'Picture',
  components: [picture, overlay, glow],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
