// Rendered cases of the made-layer components. The order makes the
// frames; here the fixture's footage `scene` stands in for them, so
// what is proven is the playing: an element in every frame, the same
// frame twice byte-identical. Pinned-label is proven with a track
// made from a formula, the shape py/track.py stores.
import type { Case } from '../../family';

const track = JSON.stringify({ width: 1080, height: 1920, fps: 30,
  points: Array.from({ length: 60 }, (_, i) => [
    Math.round((300 + 6 * i) * 10) / 10,
    Math.round((900 + 40 * Math.sin(i / 12)) * 10) / 10]) });

export const CASES: Case[] = [
  { name: 'liquid-flow', component: 'liquid-flow', rest: 40, length: 60,
    noInk: true, props: { look: 'oil-film', source: 'scene',
      opacity: 0.7, blend: 'screen' } },
  { name: 'scene-3d type', component: 'scene-3d', rest: 40, length: 60,
    noInk: true, props: { subject: 'text', text: 'Dubai', lang: 'en',
      flight: 'spline', source: 'scene' } },
  { name: 'puppet-figure', component: 'puppet-figure', rest: 71,
    length: 72, noInk: true, props: { motion: 'wave-nod',
      accent: '#1f6f5c' } },
  { name: 'pinned-label en', component: 'pinned-label', rest: 59,
    length: 60, start: true, props: { text: { text: 'Al Quoz',
      lang: 'en' }, source: 'scene', track } },
  { name: 'pinned-label ar', component: 'pinned-label', rest: 59,
    length: 60, start: true, props: { text: { text: 'القوز',
      lang: 'ar' }, source: 'scene', track } },
];
