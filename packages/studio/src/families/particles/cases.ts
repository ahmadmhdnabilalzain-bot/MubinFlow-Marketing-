// Rendered cases of particles: a confetti burst and drifting dust,
// each over the test picture. They draw no text, so no ink is read.
import type { Case } from '../../family';

export const CASES: readonly Case[] = [
  { name: 'particles confetti', component: 'particles', rest: 40,
    length: 90, noInk: true,
    props: { kind: 'confetti', seed: 7, count: 160, x: 0.5, y: 0.45,
      life: 70 } },
  { name: 'particles dust', component: 'particles', rest: 40,
    length: 90, noInk: true,
    props: { kind: 'dust', seed: 11, count: 90, x: 0.5, y: 0.5, area: 1,
      angle: 20, speed: 0.03, gravity: -0.01, drag: 0.2, size: 14,
      sway: 30, life: 90, loop: true, color: '#ffe3a3',
      accent: '#ffffff', tint: '#ffd27a' } },
];
