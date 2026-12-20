// Rendered cases of the path-morph family: a mark that becomes a
// circle and returns, and a box that becomes a mark.
import type { Case } from '../../family';

const MARK = 'M0 60 L30 0 L60 40 L90 0 L120 60 L60 120 Z';

export const CASES: Case[] = [
  { name: 'morph mark to circle and back', component: 'path-morph',
    rest: 55, length: 60, noInk: true,
    props: { fromShape: 'path', fromPath: MARK, toShape: 'circle',
      duration: 24, back: true } },
  { name: 'morph box to mark', component: 'path-morph', rest: 40,
    length: 60, noInk: true,
    props: { fromShape: 'box', toShape: 'path', toPath: MARK,
      duration: 30 } },
];
