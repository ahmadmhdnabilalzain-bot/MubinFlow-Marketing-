import { autoSplit } from './lib/split.js';
import { startLoop, sectionProgress } from './lib/loop.js';
import { ready, reduced, pinned, clamp } from './lib/env.js';

const $ = (id) => document.getElementById(id);
const box = $('roadbox'), road = $('road');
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

const TEXT = Array(6).fill('SLOW ROADS FAST SITES *').join(' ');
let glyphs = [];
let length = 0;

const pathLength = (d) => {
  const n = d.match(/-?[\d.]+ -?[\d.]+/g).map((s) => s.split(' ').map(Number));
  return n.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - n[i][0],
    q[1] - n[i][1]), 0);
};

/** One span per character; each rides the spiral by offset-distance. */
function buildGlyphs(d) {
  box.style.setProperty('--p', `path("${d}")`);
  glyphs = [...TEXT].map((ch) => {
    const s = document.createElement('span');
    s.className = ch === ' ' ? 'glyph sp' : 'glyph';
    s.textContent = ch;
    box.append(s);
    return { s, w: s.offsetWidth, at: 0 };
  });
  let x = 0;
  glyphs.forEach((g) => { g.at = x + g.w / 2; x += g.w; });
  length = pathLength(d);
}

const fitBox = () => box.style.setProperty('--k',
  Math.max(innerWidth, innerHeight) / 1000);

function frame(dt, velocity, t) {
  const p = pinned ?? sectionProgress(road);
  const start = reduced ? 0 : -p * 2400 - t * 14;
  for (const g of glyphs) {
    const at = start + g.at;
    g.s.style.offsetDistance = `${at.toFixed(1)}px`;
    g.s.style.visibility = at < 0 || at > length ? 'hidden' : 'visible';
  }
  for (const l of fillLines) {
    const r = l.getBoundingClientRect();
    const f = clamp((innerHeight * 0.9 - r.top) / (innerHeight * 0.42));
    l.style.setProperty('--f', reduced ? 1 : f.toFixed(3));
  }
}

ready(async () => {
  await document.fonts.load('900 118px Fraunces');
  fitBox();
  addEventListener('resize', fitBox);
  buildGlyphs(spiral());
  autoSplit($('fill'), (lines) => {
    fillLines = lines;
    lines.forEach((l) => { l.dataset.t = l.textContent; });
  });
  startLoop(frame);
});
