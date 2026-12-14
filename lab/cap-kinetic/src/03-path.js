import { autoSplit } from './lib/split.js';
import { startLoop, sectionProgress } from './lib/loop.js';
import { ready, reduced, pinned, clamp } from './lib/env.js';

const $ = (id) => document.getElementById(id);
const tp = $('tp'), ring = $('ring'), road = $('road');
let fillLines = [];

/** The phone gets a taller curve and a smaller type size. */
function fitRoad() {
  const svg = $('roadsvg');
  const tall = innerWidth < 600;
  svg.setAttribute('viewBox', tall ? '0 0 560 1212' : '0 0 1440 800');
  $('curve').setAttribute('d', tall
    ? 'M-60 1150 C 260 1000, 560 900, 300 640 S 60 300, 620 120'
    : 'M-120 560 C 240 260, 520 760, 860 460 S 1400 240, 1700 380');
  svg.querySelector('.onpath').style.fontSize = tall ? '88px' : '130px';
}

function frame(dt, velocity, t) {
  const p = pinned ?? sectionProgress(road);
  if (!reduced) {
    tp.setAttribute('startOffset', `${(8 - p * 140 - t * 1.2).toFixed(2)}%`);
    ring.style.setProperty('--rot', `${(p * 540 + t * 8).toFixed(1)}deg`);
  }
  for (const l of fillLines) {
    const r = l.getBoundingClientRect();
    const f = clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.42));
    l.style.setProperty('--f', reduced ? 1 : f.toFixed(3));
  }
}

ready(() => {
  fitRoad();
  addEventListener('resize', fitRoad);
  autoSplit($('fill'), (lines) => { fillLines = lines; });
  startLoop(frame);
});
