import '../shared.css';
import './board.css';
import { h, announce } from '../lib/dom.js';
import { initLight, stagger } from '../lib/light.js';
import { mountShell } from '../lib/shell.js';
import { flip, isLite } from '../lib/motion.js';
import { DAYS, FULL, CHANNELS, CARDS, START } from './data.js';
import { startDrag } from './drag.js';

let plan = START.map((c) => [...c]);          // ids per day
let held = null;                               // keyboard pick-up
let heldFrom = null;                           // plan when picked up
const els = {};                                // id -> <li>
const cols = [];                               // day -> column element
const live = h('p', { class: 'sr-only', 'aria-live': 'assertive' });
const count = h('span', { class: 'count' });

const where = (id) => {
  const day = plan.findIndex((c) => c.includes(id));
  return { day, index: plan[day].indexOf(id) };
};

function move(id, day, index) {
  const at = where(id);
  plan[at.day].splice(at.index, 1);
  plan[day].splice(index, 0, id);
  paint(true);
}

/** Put every card where `plan` says, gliding with FLIP. */
function paint(animate) {
  const apply = () => plan.forEach((ids, d) => {
    const list = cols[d].querySelector('ul');
    ids.forEach((id) => list.append(els[id]));
    cols[d].dataset.empty = ids.length === 0;
    cols[d].querySelector('.n').textContent = ids.length;
    ids.forEach((id) => { els[id].querySelector('select').value = d; });
  });
  if (animate) flip(Object.values(els), apply); else apply();
  count.textContent = `${plan.flat().length} posts this week`;
}

// ---- keyboard ------------------------------------------------------
function describe(id) {
  const { day, index } = where(id);
  return `${CARDS[id].title}, ${FULL[day]}, position ${index + 1} of `
    + `${plan[day].length}`;
}

function keyDown(e, id) {
  if (e.key === ' ' || e.key === 'Enter') {
    e.preventDefault();
    held = held === id ? null : id;
    if (held) heldFrom = plan.map((c) => [...c]);
    els[id].classList.toggle('is-held', held === id);
    announce(live, held ? `Picked up ${describe(id)}. Arrow keys move it, `
      + 'space drops, escape cancels.' : `Dropped. ${describe(id)}`);
  } else if (held === id && e.key === 'Escape') {
    held = null; els[id].classList.remove('is-held');
    plan = heldFrom; paint(true); announce(live, 'Cancelled');
  } else if (held === id && arrow(e, id)) e.preventDefault();
}

function arrow(e, id) {
  const { day, index } = where(id);
  const to = {
    ArrowLeft: [day - 1, index], ArrowRight: [day + 1, index],
    ArrowUp: [day, index - 1], ArrowDown: [day, index + 1],
  }[e.key];
  if (!to || to[0] < 0 || to[0] > 6) return !!to;
  const len = plan[to[0]].length - (to[0] === day ? 1 : 0);
  move(id, to[0], Math.max(0, Math.min(len, to[1])));
  els[id].querySelector('button').focus();
  announce(live, describe(id));
  return true;
}

// ---- build ---------------------------------------------------------
function cardNode(id) {
  const c = CARDS[id];
  const ch = CHANNELS[c.ch];
  const btn = h('button', { class: 'grip', type: 'button',
    'aria-roledescription': 'draggable post',
    'aria-label': `${c.title}, ${ch.name}, ${c.time}. Space to pick up.`,
    onkeydown: (e) => keyDown(e, id) },
  h('span', { class: 'bar', style: `--dot:${ch.color}` }),
  h('strong', {}, c.title),
  h('span', { class: 'meta' }, h('span', { class: 'glyph',
    style: `--dot:${ch.color}` }, ch.mark), `${c.time} · ${c.fmt}`),
  h('span', { class: 'foot' }, h('span', { class: 'tag', 'data-s': c.s },
    c.s[0].toUpperCase() + c.s.slice(1)),
  h('span', { class: 'who' }, c.who)));
  const sel = h('select', { 'aria-label': `Move ${c.title} to day`,
    onchange: (e) => { move(id, Number(e.target.value), 99);
      announce(live, describe(id)); } },
  ...FULL.map((d, i) => h('option', { value: i }, DAYS[i])));
  const li = h('li', { class: 'post lit' }, btn, sel);
  li.addEventListener('pointerdown', (e) => pointer(e, li, id));
  return li;
}

function pointer(e, li, id) {
  if (e.button !== 0 || e.target.closest('select')) return;
  if (e.pointerType === 'touch') return; // touch uses the day menu
  const before = plan.map((c) => [...c]);
  startDrag(li, e, cols, {
    move: (d, i) => move(id, d, i),
    drop: () => announce(live, `Dropped. ${describe(id)}`),
    cancel: () => { plan = before; paint(true); },
  });
}

function column(d) {
  const col = h('section', { class: 'col enter', 'data-day': d,
    'data-weekend': d > 4,
    'aria-label': FULL[d] },
  h('header', {}, h('b', {}, DAYS[d]), h('span', { class: 'n' }, '0')),
  h('ul', { class: 'list' }), h('p', { class: 'hint' }, 'Drop here'));
  cols.push(col);
  return col;
}

const resetBtn = h('button', { class: 'chip sweep', onclick: () => {
  plan = START.map((c) => [...c]); paint(true);
  announce(live, 'Schedule reset'); } }, 'Reset');
const app = mountShell(document.getElementById('app'),
  { crumb: 'Content calendar', active: 'Calendar' });
app.append(
  h('div', { class: 'bar-top enter' }, h('div', { class: 'week' },
    h('b', {}, '14 to 20 Dec'), count), resetBtn),
  h('div', { class: 'board' }, ...DAYS.map((_, d) => column(d))), live);
Object.keys(CARDS).forEach((id) => { els[id] = cardNode(id); });
if (isLite()) document.documentElement.dataset.lite = '';
paint(false);
stagger(app);
initLight();
