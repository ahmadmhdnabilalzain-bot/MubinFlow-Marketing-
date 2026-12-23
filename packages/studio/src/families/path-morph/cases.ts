// Rendered cases of the path-morph family: a mark that becomes a
// circle and returns, and a box that becomes a mark.
import type { Case } from '../../family';

export const CASES: Case[] = [
  { name: 'morph box to circle and back', component: 'path-morph',
    rest: 55, length: 60, noInk: true,
    props: { fromShape: 'box', toShape: 'circle', duration: 24,
      back: true } },
  { name: 'morph circle to box', component: 'path-morph', rest: 40,
    length: 60, noInk: true,
    props: { fromShape: 'circle', toShape: 'box', duration: 30 } },
];
