import type { Family } from '../../family';
import { CASES } from './cases';
import { liquidFlow } from './liquid-flow';
import { puppetFigure } from './puppet-figure';
import { pinnedLabel } from './pinned-label';
import { scene3d } from './scene-3d';

export const family: Family = {
  id: 'made',
  title: 'Layers made for the order',
  components: [liquidFlow, scene3d, pinnedLabel, puppetFigure],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
