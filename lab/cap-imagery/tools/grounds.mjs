// Generate seeded SVG grounds: node tools/grounds.mjs
import fs from 'node:fs';
import * as P from './lib/patterns.mjs';

const OUT = 'public/grounds';
fs.mkdirSync(OUT, { recursive: true });
const bg = '#f2ead8', ink = '#0e1a2b', accent = '#ff5a36';
const jobs = [
  ['contours', P.contours, { w: 1600, h: 900, seed: 41, bg, ink }],
  ['contours-dark', P.contours,
    { w: 1600, h: 900, seed: 41, bg: ink, ink: '#9fb0d0' }],
  ['flow', P.flow, { w: 1600, h: 900, seed: 7, bg, ink, accent }],
  ['guilloche', P.guilloche, { w: 1200, h: 1200, seed: 3, bg: ink,
    ink: '#e9dcc0' }],
  ['dotfield', P.dotfield, { w: 1600, h: 900, seed: 19, bg, ink, accent }],
  ['contours-phone', P.contours, { w: 780, h: 1400, seed: 41, bg, ink }],
  ['dotfield-phone', P.dotfield,
    { w: 780, h: 1400, seed: 19, bg, ink, accent, cell: 20 }],
];
for (const [name, fn, o] of jobs) {
  const s = fn(o);
  fs.writeFileSync(`${OUT}/${name}.svg`, s);
  console.log(name, (s.length / 1024).toFixed(0), 'KB');
}
