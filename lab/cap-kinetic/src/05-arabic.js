import { animate, stagger } from 'motion';
import { autoSplit } from './lib/split.js';
import { splitChars, setAxes } from './lib/axes.js';
import { revealLines, revealOnView } from './lib/reveal.js';
import { makeMarquee } from './lib/marquee.js';
import { startLoop } from './lib/loop.js';
import { makeWall } from './lib/wall.js';
import { ready, reduced, still } from './lib/env.js';

const $ = (id) => document.getElementById(id);
const live = !reduced && !still;

/** WRONG, on purpose: every letter becomes its own box. */
function wrongWay() {
  const chars = splitChars($('wrong'));
  if (!live) return;
  animate(chars, { transform: ['translateY(0em)', 'translateY(-0.14em)',
    'translateY(0em)'] }, { duration: 1.6, repeat: Infinity,
    delay: stagger(0.07) });
}

/** RIGHT: lines out of masks, entering from the start (right) edge. */
function rightWay() {
  const play = (lines) => revealLines(lines, { axis: 'x', from: 110 });
  let lines = [];
  autoSplit($('right'), (l) => { lines = l; if (live) play(l); });
  if (live) setInterval(() => play(lines), 4200);
}

const pointer = { x: 0.5, y: 0.5, live: false };
addEventListener('pointermove', (e) => {
  pointer.x = e.clientX / innerWidth;
  pointer.y = e.clientY / innerHeight;
  pointer.live = true;
});

/** Each row is ONE unit (a whole word): the lens never splits Arabic. */
function buildWall() {
  const rows = [...document.querySelectorAll('.wrow .w')].map((el) => ({
    el, units: [el], scale: 1 }));
  return makeWall(rows, { wght: [250, 900], wdth: [62, 100], radius: 0.6 });
}

ready(() => {
  const wall = buildWall();
  wrongWay();
  rightWay();
  autoSplit($('lead'), (lines) => revealOnView($('lead'), lines,
    { axis: 'x', from: 110 }));
  const step = makeMarquee([...document.querySelectorAll('.row')]);
  startLoop((dt, velocity, t) => {
    step(dt, velocity);
    wall(pointer.live ? pointer : { x: 0.5 + 0.35 * Math.sin(t * 0.6),
      y: 0.5 + 0.35 * Math.sin(t * 0.8) }, t);
    const k = reduced ? 0.8 : 0.5 + 0.5 * Math.sin(t * 1.1);
    setAxes($('axis'), { w: Math.round(200 + 700 * k),
      wd: Math.round(62 + 38 * k) });
  });
});
