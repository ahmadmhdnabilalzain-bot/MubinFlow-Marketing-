// Stacked area chart as plain SVG. Values arrive already resampled to
// POINTS columns so tweening between windows is a per-column mix.
import { s } from '../lib/dom.js';
import { clamp } from '../lib/dom.js';

export const POINTS = 60;
// Narrow screens get a squarer viewBox so axis text stays readable.
const NARROW = window.innerWidth < 600;
const W = NARROW ? 380 : 720;
const H = NARROW ? 250 : 280;
const PAD = { l: 44, r: 12, t: 12, b: 26 };
const IW = W - PAD.l - PAD.r;
const IH = H - PAD.t - PAD.b;

/** Linear resample of a slice to POINTS columns. */
export function resample(values) {
  const out = [];
  for (let i = 0; i < POINTS; i++) {
    const x = (i / (POINTS - 1)) * (values.length - 1);
    const lo = Math.floor(x);
    const hi = Math.min(values.length - 1, lo + 1);
    out.push(values[lo] + (values[hi] - values[lo]) * (x - lo));
  }
  return out;
}

export const colX = (i) => PAD.l + (i / (POINTS - 1)) * IW;

export function createChart(onMove) {
  const svg = s('svg', {
    viewBox: `0 0 ${W} ${H}`, class: 'chart', role: 'img',
    'aria-hidden': 'true',
  });
  const grid = s('g', { class: 'grid' });
  const areas = s('g');
  const cursor = s('line', { class: 'cursor', y1: PAD.t, y2: H - PAD.b });
  const hit = s('rect', {
    x: PAD.l, y: PAD.t, width: IW, height: IH, fill: 'transparent',
  });
  svg.append(grid, areas, cursor, hit);
  const toCol = (ev) => {
    const box = svg.getBoundingClientRect();
    const x = ((ev.clientX - box.left) / box.width) * W;
    return clamp(Math.round(((x - PAD.l) / IW) * (POINTS - 1)),
      0, POINTS - 1);
  };
  hit.addEventListener('pointermove', (e) => onMove(toCol(e)));
  hit.addEventListener('pointerdown', (e) => onMove(toCol(e)));
  return { svg, grid, areas, cursor, toCol };
}

/** Draw stacks (array of series, bottom first) with a shared y max. */
export function draw(chart, stacks, colors, max) {
  const base = new Array(POINTS).fill(0);
  chart.areas.replaceChildren();
  stacks.forEach((vals, k) => {
    const top = vals.map((v, i) => v + base[i]);
    const y = (v) => PAD.t + IH - (v / max) * IH;
    const up = top.map((v, i) => `${colX(i)},${y(v)}`);
    const down = base.map((v, i) => `${colX(i)},${y(v)}`).reverse();
    chart.areas.append(
      s('polygon', { points: [...up, ...down].join(' '),
        fill: colors[k], 'fill-opacity': '.28' }),
      s('polyline', { points: up.join(' '), fill: 'none',
        stroke: colors[k], 'stroke-width': '2',
        'stroke-linejoin': 'round' }));
    top.forEach((v, i) => { base[i] = v; });
  });
  drawGrid(chart, max);
}

function drawGrid(chart, max) {
  chart.grid.replaceChildren();
  for (let i = 0; i <= 4; i++) {
    const y = PAD.t + (IH * i) / 4;
    const v = Math.round(max * (1 - i / 4));
    chart.grid.append(
      s('line', { x1: PAD.l, x2: W - PAD.r, y1: y, y2: y }),
      Object.assign(s('text', { x: PAD.l - 8, y: y + 4,
        'text-anchor': 'end' }), { textContent: short(v) }));
  }
}

const short = (n) => (n >= 1000 ? `${Math.round(n / 100) / 10}k` : `${n}`);

export function moveCursor(chart, col) {
  const x = colX(col);
  chart.cursor.setAttribute('x1', x);
  chart.cursor.setAttribute('x2', x);
  chart.cursor.style.opacity = col == null ? 0 : 1;
}
