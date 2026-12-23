// A five-layer figure drawn from shapes (no picture needed), and the
// rendered cases of the family. The figure is fictional.
import type { Case } from '../../family';

const SKIN = '#c58b5c';
const CLOTH = '#f4efe6';

export const FIGURE = {
  size: [400, 600],
  joints: [
    { id: 'hip', pivot: [200, 330], min: -30, max: 30 },
    { id: 'neck', parent: 'hip', pivot: [200, 215], min: -35, max: 35 },
    { id: 'shoulder', parent: 'hip', pivot: [263, 235], min: -170,
      max: 20 },
    { id: 'elbow', parent: 'shoulder', pivot: [264, 330], min: -100,
      max: 100 },
    { id: 'tail', parent: 'neck', pivot: [232, 140], min: -60, max: 60,
      spring: { stiffness: 140, damping: 14 } },
  ],
  layers: [
    { id: 'body', joint: 'hip', kind: 'path', fill: CLOTH,
      box: [125, 220, 150, 340],
      d: 'M150 220 L250 220 L275 560 L125 560 Z' },
    { id: 'tail', joint: 'tail', kind: 'path', fill: '#b8323c',
      box: [228, 140, 42, 110],
      d: 'M232 140 C262 150 270 200 258 250 L240 245 C246 205 240 '
        + '170 228 150 Z' },
    { id: 'head', joint: 'neck', kind: 'ellipse', fill: SKIN,
      box: [155, 90, 90, 110] },
    { id: 'arm', joint: 'shoulder', kind: 'rect', fill: CLOTH,
      box: [250, 225, 28, 110] },
    { id: 'forearm', joint: 'elbow', kind: 'path', fill: SKIN,
      box: [250, 325, 28, 105],
      d: 'M250 330 L278 330 L278 405 C278 430 250 430 250 405 Z' },
  ],
};

export const MOTIONS = ['wave', 'nod', 'wave-nod', 'still'];

export const RIG = JSON.stringify(FIGURE);

export const CASES: Case[] = [
  { name: 'figure waves and nods', component: 'puppet', rest: 71,
    length: 72, noInk: true,
    props: { rig: RIG, motion: 'wave-nod' } },
  { name: 'figure waves', component: 'puppet', rest: 71, length: 72,
    noInk: true, props: { rig: RIG, motion: 'wave' } },
];
