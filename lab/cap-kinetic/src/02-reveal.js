import { autoSplit } from './lib/split.js';
import { revealLines, revealOnView } from './lib/reveal.js';
import { makeMarquee } from './lib/marquee.js';
import { startLoop } from './lib/loop.js';
import { ready } from './lib/env.js';

const $$ = (s) => [...document.querySelectorAll(s)];

const PHRASES = ['We move type', 'Slow down', 'Scroll fast',
  'Open late', 'Made by hand', 'Read it twice'];

/** Two stacks of marquee rows; the top one is a pointer-driven lens. */
function typeWall() {
  const half = (t) => `<span>${t}</span><b>✱</b>`.repeat(5);
  for (const layer of document.querySelectorAll('.layer')) {
    layer.innerHTML = PHRASES.map((t, i) => `<div class="row"
      data-dir="${i % 2 ? -1 : 1}" data-speed="${55 + i * 9}">
      <div class="track">${half(t)}${half(t)}</div></div>`).join('');
  }
  const wall = document.getElementById('wall2');
  const inv = wall.querySelector('.inv');
  const lens = { x: 0.5, y: 0.5, live: false };
  addEventListener('pointermove', (e) => {
    const r = wall.getBoundingClientRect();
    lens.x = (e.clientX - r.left) / r.width;
    lens.y = (e.clientY - r.top) / r.height;
    lens.live = true;
  });
  return (t) => {
    const x = lens.live ? lens.x : 0.5 + 0.32 * Math.sin(t * 0.6);
    const y = lens.live ? lens.y : 0.5 + 0.28 * Math.sin(t * 0.9);
    const rad = Math.min(innerWidth, innerHeight) * 0.3;
    inv.style.setProperty('--cx', `${(x * 100).toFixed(2)}%`);
    inv.style.setProperty('--cy', `${(y * 100).toFixed(2)}%`);
    inv.style.setProperty('--r', `${rad}px`);
  };
}

ready(() => {
  const lens = typeWall();
  let first = true;
  autoSplit(document.getElementById('h1'), (lines) => {
    if (first) revealLines(lines, { delay: 0.15 });
    first = false;
  });
  const seen = new WeakSet();
  for (const node of [document.getElementById('p1'), ...$$('.split')]) {
    autoSplit(node, (lines) => {
      if (!seen.has(node)) revealOnView(node, lines);
      seen.add(node);
    });
  }
  const step = makeMarquee($$('.row'));
  startLoop((dt, velocity, t) => {
    lens(t);
    step(dt, velocity);
  });
});
