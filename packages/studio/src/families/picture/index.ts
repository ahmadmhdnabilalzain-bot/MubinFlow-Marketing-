import type { Family } from '../../family';
import { glow } from '../../components/glow';
import { overlay } from '../../components/overlay';
import { picture } from '../../components/picture';
import { maskReveal } from './mask-reveal';
import { splitGrid } from './split-grid';
import { speedRamp } from './speed-ramp';
import { textMatte } from './text-matte';
import { cutoutInScene } from './cutout-in-scene';
import { CASES } from './cases';

export const family: Family = {
  id: 'picture',
  title: 'Picture',
  components: [picture, overlay, glow, maskReveal, splitGrid,
    speedRamp, textMatte, cutoutInScene],
  cases: CASES,
  joins: [],
  moves: [],
  finishes: [],
};
