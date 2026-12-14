import './tokens.css';
import './base.css';
import './controls.css';
import './controls2.css';
import './vt.css';
import './page2.css';
import './cursor.css';
import { initCursor } from './cursor.js';
import { initLight } from './light.js';
import { motionPreview } from './preview.js';
import { transition, nameThem, clearNames } from './vt.js';
import { CLIENTS, tile, detail } from './clients.js';
import { overview } from './overview.js';

initLight();
initCursor();
motionPreview();
if (new URLSearchParams(location.search).has('slow')) {
  document.documentElement.dataset.slow = '';
}
const view = document.querySelector('#view');

// ---- same-document routes: #/ and #/client/<id> ----
const parse = () => {
  const m = location.hash.match(/^#\/client\/(\d+)/);
  return m ? { id: +m[1] } : { id: 0 };
};
let current = null;

function paint(route) {
  if (route.id) {
    view.innerHTML = detail(CLIENTS.find((c) => c.id === route.id));
    return;
  }
  view.innerHTML = overview();
  wireOverview();
}

async function go(route, back) {
  const first = current === null;
  const from = current;
  current = route;
  if (first) { paint(route); return; }
  // The shared element carries the name "hero" in both states.
  const tileId = route.id || from.id;
  const old = view.querySelector(route.id
    ? `.tile[data-id="${tileId}"] .nm` : '.detail__hero h1');
  if (old) old.style.viewTransitionName = 'hero';
  view.style.viewTransitionName = 'body';
  const update = () => {
    paint(route);
    const el = route.id ? null
      : view.querySelector(`.tile[data-id="${tileId}"] .nm`);
    if (el) el.style.viewTransitionName = 'hero';
  };
  await transition(update, [back ? 'back' : 'forward']);
  clearNames(view.querySelectorAll('.nm, h1'));
  view.style.viewTransitionName = '';
}

addEventListener('hashchange', () => {
  const r = parse();
  go(r, r.id === 0);
});

// ---- tabs and filters inside the overview ----
function wireOverview() {
  const tabs = [...view.querySelectorAll('[role=tab]')];
  const panel = view.querySelector('.panel');
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    const now = tabs.findIndex((x) => x.getAttribute('aria-selected')
      === 'true');
    if (i === now) return;
    panel.style.viewTransitionName = 'panel';
    transition(() => selectTab(tabs, t, panel),
      [i > now ? 'forward' : 'back'])
      .then(() => { panel.style.viewTransitionName = ''; });
  }));
  view.querySelectorAll('.chip').forEach((chip) =>
    chip.addEventListener('click', () => filter(chip)));
}

function selectTab(tabs, tab, panel) {
  tabs.forEach((t) => {
    t.setAttribute('aria-selected', String(t === tab));
    t.tabIndex = t === tab ? 0 : -1;
  });
  panel.innerHTML = tab.dataset.body;
}

async function filter(chip) {
  const kind = chip.dataset.kind;
  const tiles = [...view.querySelectorAll('.tile')];
  nameThem(tiles.map((t) => [t, `t${t.dataset.id}`]));
  view.querySelectorAll('.chip').forEach((c) =>
    c.setAttribute('aria-pressed', String(c === chip)));
  await transition(() => tiles.forEach((t) => {
    t.hidden = kind !== 'All' && t.dataset.kind !== kind;
  }));
  clearNames(tiles);
}

go(parse(), false);
window.__ready = true;
