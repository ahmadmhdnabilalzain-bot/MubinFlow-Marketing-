// The stylise family: video looks made of four finish steps, each a
// pure function of the finished frame. The lead lists this folder in
// src/families/index.ts.
import type { Family } from '../../family';
import { halftone } from './halftone';
import { dither } from './dither';
import { posterise } from './posterise';
import { inkEdge } from './ink-edge';

export { halftone, dither, posterise, inkEdge };
export { LOOKS, FRAME_BUDGET_MS } from './cases';

export const family: Family = {
  id: 'stylise',
  title: 'Stylise',
  components: [],
  cases: [],
  joins: [],
  moves: [],
  finishes: [halftone, dither, posterise, inkEdge],
};
