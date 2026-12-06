// Rendered cases of this family: one per component, language and
// variant, each in its own time window of one composition.
import type { Case } from '../../family';

export const CASES: Case[] = [
  { name: 'overlay', component: 'overlay', rest: 40, length: 90,
    noInk: true, props: { source: 'scene', width: 0.5, fadeIn: 8 } },
  { name: 'glow', component: 'glow', rest: 40, length: 90, noInk: true,
    props: { x: 0.5, y: 0.5, radius: 0.5, fadeIn: 10 } },
  { name: 'picture', component: 'picture', rest: 40, length: 90,
    noInk: true, props: { source: 'scene', push: 1.1 } },
];
