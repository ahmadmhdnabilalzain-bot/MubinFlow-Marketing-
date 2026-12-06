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
  { name: 'mask-reveal rounded', component: 'mask-reveal', rest: 50,
    length: 90, noInk: true, props: { source: 'scene', shape: 'rounded',
      grow: 'line', radius: 56, line: 3 } },
  { name: 'mask-reveal circle', component: 'mask-reveal', rest: 50,
    length: 90, noInk: true, props: { source: 'scene', shape: 'circle',
      feather: 1.5, frames: 30, openEase: 'standard' } },
  { name: 'mask-reveal slit rtl', component: 'mask-reveal', rest: 50,
    length: 90, noInk: true, props: { source: 'scene', shape: 'rounded',
      grow: 'edge', reading: 'rtl', inset: 40 } },
  { name: 'split-grid four', component: 'split-grid', rest: 60,
    length: 90, noInk: true, props: { reveal: 'mask', expand: 2,
      expandAt: 62, sources: 'scene,scene,scene,scene' } },
  { name: 'split-grid three rtl', component: 'split-grid', rest: 40,
    length: 90, noInk: true, props: { reveal: 'slide', reading: 'rtl',
      sources: 'scene,scene,scene' } },
  { name: 'speed-ramp', component: 'speed-ramp', rest: 70,
    length: 90, noInk: true, props: { source: 'scene', rateIn: 1.4,
      rateSlow: 0.3, lead: 15, slow: 24 } },
];
