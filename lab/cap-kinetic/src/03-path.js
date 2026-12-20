import { autoSplit } from './lib/split.js';
import { startLoop, sectionProgress } from './lib/loop.js';
import { ready, reduced, pinned, clamp } from './lib/env.js';

const $ = (id) => document.getElementById(id);
const tp = $('tp'), road = $('road');
let fillLines = [];

/**
 * A clockwise spiral, outer end first. Clockwise on screen keeps the
 * glyphs on the outer, fanning side of the bend, so letters never
 * crowd each other (the tight S-curve of round 1 did).
 */
function spiral(turns = 3.1, r0 = 470, r1 = 120, step = 3) {
  const pts = [];
  const n = Math.round((turns * 360) / step);
  for (let i = 0; i <= n; i++) {
    const a = (i * step * Math.PI) / 180;
    const r = r0 + ((r1 - r0) * i) / n;
    const x = (500 + r * Math.cos(a)).toFixed(1);
    pts.push(`${x} ${(500 + r * Math.sin(a)).toFixed(1)}`);
  }
  return `M${pts.join(' L')}`;
}

function frame(dt, velocity, t) {
  const p = pinned ?? sectionProgress(road);
  if (!reduced) {
    tp.setAttribute('startOffset', (-p * 2400 - t * 14).toFixed(1));
  }
  for (const l of fillLines) {
    const r = l.getBoundingClientRect();
    const f = clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.42));
    l.style.setProperty('--f', reduced ? 1 : f.toFixed(3));
  }
}

ready(() => {
  $('curve').setAttribute('d', spiral());
  autoSplit($('fill'), (lines) => {
    fillLines = lines;
    lines.forEach((l) => { l.dataset.t = l.textContent; });
  });
  startLoop(frame);
});
