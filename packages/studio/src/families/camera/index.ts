import type { Family } from '../../family';
import { push } from './push';
import { shot } from './shot';
import { parallax } from './parallax';
import { dollyZoomMove } from './dolly-zoom';
import { handheld } from './handheld';
import { focusPull } from './focus-pull';

export const family: Family = {
  id: 'camera',
  title: 'Camera and depth',
  components: [],
  cases: [],
  joins: [],
  moves: [push, shot, parallax, dollyZoomMove, handheld, focusPull],
  finishes: [],
};
