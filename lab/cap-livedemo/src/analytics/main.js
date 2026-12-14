import '../shared.css';
import './analytics.css';
import { h, s, announce, clamp } from '../lib/dom.js';
import { initLight, stagger } from '../lib/light.js';
import { mountShell } from '../lib/shell.js';
import { tween, isLite } from '../lib/motion.js';
import { CHANNELS, METRICS, SERIES, DAYS, dayLabel, fmt } from './data.js';
import { POINTS, resample, createChart, draw, moveCursor } from './chart.js';

const state = {
  metric: 'reach', on: new Set(CHANNELS.map((c) => c.id)),
  span: 30, end: DAYS - 1, probe: DAYS - 1,
};
let shown = null; // stacks currently on screen (resampled)
let stopTween = () => {};
const root = mountShell(document.getElementById('app'),
  { crumb: 'Campaign report', active: 'Reports' });
const live = h('p', { class: 'sr-only', 'aria-live': 'polite' });
const chart = createChart((col) => setProbe(colToDay(col)));

const activeChannels = () => CHANNELS.filter((c) => state.on.has(c.id));
const start = () => state.end - state.span + 1;
const colToDay = (col) => Math.round(start() + (col / (POINTS - 1))
  * (state.span - 1));

function slice(ch, from, to) {
  return SERIES[state.metric][ch.id].slice(from, to + 1);
}
const total = (from, to) => activeChannels().reduce((sum, ch) =>
  sum + slice(ch, from, to).reduce((a, b) => a + b, 0), 0);

function targetStacks() {
  return activeChannels().map((ch) =>
    resample(slice(ch, start(), state.end)));
}

function render(animate = true) {
  const next = targetStacks();
  const colors = activeChannels().map((c) => c.color);
  const max = niceMax(next);
  const from = shown && shown.length === next.length ? shown : null;
  stopTween();
  if (!from || !animate || isLite()) {
    draw(chart, next, colors, max);
  } else {
    stopTween = tween(from.flat(), next.flat(), 520, (flat) => {
      draw(chart, chunk(flat), colors, max);
    });
  }
  shown = next;
  renderKpis();
  renderBars();
  renderSpark();
  renderPosts();
  setProbe(state.probe, false);
}

const chunk = (flat) => Array.from({ length: flat.length / POINTS },
  (_, k) => flat.slice(k * POINTS, (k + 1) * POINTS));

function niceMax(stacks) {
  const top = Math.max(1, ...Array.from({ length: POINTS }, (_, i) =>
    stacks.reduce((a, s) => a + s[i], 0)));
  const step = 10 ** Math.floor(Math.log10(top));
  return Math.ceil(top / step) * step;
}

// ---- KPIs, bars, tooltip -------------------------------------------
const kpiNodes = {};
function renderKpis() {
  const cur = total(start(), state.end);
  const prevFrom = Math.max(0, start() - state.span);
  const prev = total(prevFrom, start() - 1);
  const delta = prev ? ((cur - prev) / prev) * 100 : 0;
  const days = state.span;
  const set = (key, value, text) => {
    const node = kpiNodes[key];
    const was = Number(node.dataset.v || 0);
    node.dataset.v = value;
    tween(was, value, 520, (v) => { node.textContent = text(v); });
  };
  set('total', cur, fmt);
  set('avg', cur / days, fmt);
  set('delta', delta, (v) => `${v >= 0 ? '+' : ''}${v.toFixed(1)}%`);
  kpiNodes.delta.dataset.dir = delta >= 0 ? 'up' : 'down';
  kpiNodes.range.textContent =
    `${dayLabel(start())} to ${dayLabel(state.end)}`;
}

function renderBars() {
  const all = CHANNELS.map((c) => ({ c,
    v: slice(c, start(), state.end).reduce((a, b) => a + b, 0) }));
  const max = Math.max(...all.map((a) => a.v));
  all.forEach(({ c, v }) => {
    const row = bars[c.id];
    const on = state.on.has(c.id);
    row.style.opacity = on ? 1 : 0.35;
    row.querySelector('i').style.transform = `scaleX(${v / max})`;
    row.querySelector('b').textContent = fmt(v);
  });
}

const tip = h('div', { class: 'tip', 'aria-hidden': 'true' });
function setProbe(day, say = true) {
  state.probe = clamp(day, start(), state.end);
  const col = ((state.probe - start()) / Math.max(1, state.span - 1))
    * (POINTS - 1);
  moveCursor(chart, col);
  const rows = activeChannels().map((c) =>
    ({ c, v: SERIES[state.metric][c.id][state.probe] }));
  const sum = rows.reduce((a, r) => a + r.v, 0);
  tip.replaceChildren(h('strong', {}, dayLabel(state.probe)),
    ...rows.map((r) => h('span', {},
      h('i', { class: 'dot', style: `--dot:${r.c.color}` }),
      `${r.c.name} ${fmt(r.v)}`)),
    h('em', {}, `Total ${fmt(sum)}`));
  const pct = (col / (POINTS - 1)) * 100;
  tip.style.setProperty('--x', (pct / 100) * chart.svg.clientWidth);
  tip.dataset.side = pct > 55 ? 'left' : 'right';
  probeInput.value = state.probe;
  if (say) announce(live, `${dayLabel(state.probe)}: ${fmt(sum)} `
    + `${label(state.metric).toLowerCase()}`);
}
const label = (id) => METRICS.find((m) => m.id === id).label;

// ---- Sparkline and top posts ----------------------------------------
const spark = s('svg', { class: 'spark', viewBox: '0 0 100 28',
  'aria-hidden': 'true', preserveAspectRatio: 'none' });
function renderSpark() {
  const days = [];
  for (let d = start(); d <= state.end; d++) {
    days.push(activeChannels().reduce((a, c) =>
      a + SERIES[state.metric][c.id][d], 0));
  }
  const max = Math.max(...days);
  const min = Math.min(...days);
  const pts = days.map((v, i) => `${(i / (days.length - 1)) * 100},`
    + `${26 - ((v - min) / Math.max(1, max - min)) * 24}`).join(' ');
  spark.replaceChildren(s('polyline', { points: pts, fill: 'none',
    stroke: 'var(--accent)', 'stroke-width': '1.6',
    'vector-effect': 'non-scaling-stroke' }));
}
const POSTS = [['Ramadan menu teaser reel', 'tt', 0.2],
  ['Meet the chef: story', 'ig', 0.16], ['Brunch carousel', 'ig', 0.13],
  ['Spring offer, 15s ad', 'ga', 0.11], ['Hiring: front of house', 'li', 0.07]];
const postRows = POSTS.map(([title, ch]) => {
  const c = CHANNELS.find((x) => x.id === ch);
  const num = h('td', { class: 'r' });
  const bar = h('i', {});
  return { ch, num, bar, tr: h('tr', {},
    h('td', {}, h('span', { class: 'glyph', style: `--dot:${c.color}` },
      c.name.slice(0, 2)), title),
    h('td', { class: 'bar-cell' }, h('div', {}, bar)), num) };
});
function renderPosts() {
  const t = total(start(), state.end);
  const vals = POSTS.map(([, ch, share]) => (state.on.has(ch) ? share * t
    * (0.6 + CHANNELS.findIndex((c) => c.id === ch) * 0.1) : 0));
  const max = Math.max(1, ...vals);
  postRows.forEach((r, i) => {
    r.num.textContent = vals[i] ? fmt(vals[i]) : '-';
    r.bar.style.transform = `scaleX(${vals[i] / max})`;
    r.tr.style.opacity = vals[i] ? 1 : 0.35;
  });
}

// ---- Controls ------------------------------------------------------
function radio(items, key, name) {
  const group = h('div', { role: 'radiogroup', 'aria-label': name,
    class: 'seg' });
  items.forEach((it) => {
    const btn = h('button', { role: 'radio', class: 'seg-btn sweep',
      'aria-checked': String(state[key] === it.id), onclick: () => {
        state[key] = it.id;
        group.querySelectorAll('button').forEach((b) =>
          b.setAttribute('aria-checked', String(b === btn)));
        render(true);
      } }, it.label);
    group.append(btn);
  });
  group.addEventListener('keydown', (e) => arrowNav(e, group));
  return group;
}

function arrowNav(e, group) {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
  if (!keys[e.key]) return;
  const btns = [...group.querySelectorAll('button')];
  const i = btns.indexOf(document.activeElement);
  const next = btns[(i + keys[e.key] + btns.length) % btns.length];
  next.focus(); next.click(); e.preventDefault();
}

const spans = [7, 30, 90].map((n) => ({ id: n, label: `${n}d` }));
const metricGroup = radio(METRICS, 'metric', 'Metric');
const spanGroup = radio(spans, 'span', 'Window length');
spanGroup.addEventListener('click', () => {
  state.end = Math.max(state.end, state.span - 1);
  endInput.min = state.span - 1;
  endInput.value = state.end;
});

const endInput = h('input', { type: 'range', min: 29, max: DAYS - 1,
  value: state.end, 'aria-label': 'Window end date, drag to scrub',
  oninput: (e) => { state.end = Number(e.target.value); render(true); } });
const probeInput = h('input', { type: 'range', min: 0, max: DAYS - 1,
  value: state.probe, class: 'probe',
  'aria-label': 'Inspect a day inside the window',
  oninput: (e) => setProbe(Number(e.target.value)) });

const chips = CHANNELS.map((c) => h('button', { class: 'chip sweep',
  'aria-pressed': 'true', style: `--dot:${c.color}`, onclick: (e) => {
    const on = state.on.has(c.id);
    if (on && state.on.size === 1) return; // keep one channel on
    on ? state.on.delete(c.id) : state.on.add(c.id);
    e.currentTarget.setAttribute('aria-pressed', String(!on));
    render(true);
  } }, h('i', { class: 'dot' }), c.name));

const bars = Object.fromEntries(CHANNELS.map((c) => [c.id,
  h('li', { style: `--dot:${c.color}` }, h('span', {}, c.name),
    h('div', {}, h('i', {})), h('b', {}))]));

function kpi(key, name, extra) {
  kpiNodes[key] = h('strong', { class: 'num' }, '0');
  return h('div', { class: 'kpi' }, h('span', {}, name), kpiNodes[key],
    extra);
}
kpiNodes.range = h('span', { class: 'range' });

root.append(
  h('div', { class: 'toolbar enter' }, metricGroup, spanGroup),
  h('div', { class: 'grid2' },
    h('section', { class: 'glass lit enter plot' },
      h('div', { class: 'plot-head' }, kpiNodes.range,
        h('div', { class: 'chips' }, ...chips)),
      h('div', { class: 'stage' }, chart.svg, tip),
      h('label', { class: 'scrub' }, h('span', {}, 'Inspect day'),
        probeInput),
      h('label', { class: 'scrub' }, h('span', {}, 'Scrub window'),
        endInput)),
    h('aside', { class: 'side' },
      h('div', { class: 'ruled enter kpis' }, kpi('total', 'Total', spark),
        kpi('avg', 'Per day'), kpi('delta', 'Vs previous window')),
      h('div', { class: 'inset enter split' }, h('h2', {}, 'By channel'),
        h('ul', {}, ...Object.values(bars))))),
  h('section', { class: 'posts enter' }, h('h2', {}, 'Top posts in window'),
    h('table', {}, h('thead', {}, h('tr', {}, h('th', {}, 'Post'),
      h('th', { class: 'bar-cell' }, ''), h('th', { class: 'r' }, 'Reach'))),
    h('tbody', {}, ...postRows.map((r) => r.tr)))),
  live);
if (isLite()) document.documentElement.dataset.lite = '';
stagger(document);
initLight();
render(false);
