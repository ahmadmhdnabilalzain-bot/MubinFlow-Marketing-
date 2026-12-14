import { AXES, setAxes, fitWidth, splitChars } from './lib/axes.js';
import { startLoop, sectionProgress } from './lib/loop.js';
import { makeWall } from './lib/wall.js';
import {
  ready, reduced, coarse, pinned, clamp, lerp, ease,
} from './lib/env.js';

const $ = (id) => document.getElementById(id);
const hero = $('hero'), word = $('word'), pin = hero.firstElementChild;
const readout = $('readout');
const pointer = { x: 0.5, y: 0.5, sx: 0.5, sy: 0.5, live: false };

addEventListener('pointermove', (e) => {
  pointer.x = e.clientX / innerWidth;
  pointer.y = e.clientY / innerHeight;
  pointer.live = true;
});

function heroFrame(t) {
  const p = pinned ?? sectionProgress(hero);
  const [w0, w1] = AXES.wght, [d0, d1] = AXES.wdth;
  const wght = reduced ? 800 : lerp(w0, w1, ease(clamp(p * 1.15)));
  // Touch has no hover: a slow sine plays the width axis instead.
  const wave = 0.5 + 0.5 * Math.sin(t * 0.8);
  const px = pointer.live && !coarse ? pointer.sx : wave;
  const wdth = reduced ? 100 : lerp(d0, d1, ease(px));
  setAxes(word, { wght: Math.round(wght), wdth: Math.round(wdth) });
  fitWidth(word, pin.querySelector('.kicker'));
  $('m-wght').style.setProperty('--m', (wght - w0) / (w1 - w0));
  $('m-wdth').style.setProperty('--m', (wdth - d0) / (d1 - d0));
  $('m-opsz').style.setProperty('--m', 1);
  readout.textContent =
    `wght ${Math.round(wght)} / wdth ${Math.round(wdth)} / opsz 144`;
}

function proximity(chars, R) {
  const rects = chars.map((c) => c.getBoundingClientRect());
  chars.forEach((c, i) => {
    const r = rects[i];
    const dx = pointer.sx * innerWidth - (r.left + r.width / 2);
    const dy = pointer.sy * innerHeight - (r.top + r.height / 2);
    const k = reduced ? 0.3 : clamp(1 - Math.hypot(dx, dy) / R) ** 1.4;
    setAxes(c, { wght: Math.round(lerp(120, 1000, k)),
      wdth: Math.round(lerp(70, 130, k)), opsz: 144 });
  });
}

/** Phone: the word is cut in two so the letters can be tall. */
function narrowRows() {
  const wall = document.querySelector('.wall');
  const note = wall.querySelector('.wallnote');
  wall.querySelectorAll('.wrow').forEach((r) => r.remove());
  ['STRE', 'TCH', 'STRE', 'TCH', 'STRE', 'TCH'].forEach((t) => {
    const row = document.createElement('div');
    row.className = 'wrow';
    row.innerHTML = `<div class="w" data-w="${t}"></div>`;
    wall.insertBefore(row, note);
  });
  wall.style.setProperty('--n', 6);
}

function buildWall() {
  if (innerWidth < 600) narrowRows();
  const rows = [...document.querySelectorAll('.wrow .w')].map((el) => {
    const units = splitChars(el, el.dataset.w);
    return { el, units, scale: 1 };
  });
  return makeWall(rows);
}

ready(() => {
  const wall = buildWall();
  const chars = [...splitChars($('line1')), ...splitChars($('line2'))];
  const prox = $('prox');
  if (!pointer.live) { pointer.x = 0.4; pointer.y = 0.45; }
  setAxes($('opsz'), { wght: 380, wdth: 100, opsz: 14 });
  startLoop((dt, v, t) => {
    pointer.sx = lerp(pointer.sx, pointer.x, 1 - Math.exp(-dt * 10));
    pointer.sy = lerp(pointer.sy, pointer.y, 1 - Math.exp(-dt * 10));
    const idle = { x: 0.5 + 0.38 * Math.sin(t * 0.7),
      y: 0.5 + 0.3 * Math.sin(t * 0.43) };
    wall(pointer.live && !coarse ? pointer : idle);
    heroFrame(t);
    const pr = prox.getBoundingClientRect();
    if (pr.top < innerHeight && pr.bottom > 0)
      proximity(chars, Math.max(220, innerWidth * 0.2));
    const o = clamp(1 - pr.top / innerHeight);
    const opsz = Math.round(lerp(8, 144, o));
    setAxes($('opsz'), { wght: 380, wdth: 100, opsz });
  });
});
