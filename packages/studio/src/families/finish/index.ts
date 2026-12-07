import type { Family } from '../../family';
import { vignette } from './vignette';
import { grade } from './grade';
import { grain } from './grain';
import { bloom } from './bloom';
import { halation } from './halation';
import { optics } from './optics';
import { lightSweep } from './light-sweep';
import { glitch } from './glitch';

export const family: Family = {
  id: 'finish',
  title: 'Finish',
  components: [],
  cases: [],
  joins: [],
  moves: [],
  finishes: [vignette, grade, grain, bloom, halation, optics, lightSweep,
    glitch],
};
