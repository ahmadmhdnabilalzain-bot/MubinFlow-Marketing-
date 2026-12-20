// Rendered cases of the physics2d family: ten icons that drop and
// stack, and a lighter bouncy drop of six.
import type { Case } from '../../family';

export const CASES: Case[] = [
  { name: 'ten icons drop and stack', component: 'physics2d', rest: 89,
    length: 90, noInk: true,
    props: { count: 10, seed: 7, bin: 0.3 } },
  { name: 'six bouncy icons', component: 'physics2d', rest: 89,
    length: 90, noInk: true,
    props: { count: 6, seed: 21, bounce: 0.5 } },
];
