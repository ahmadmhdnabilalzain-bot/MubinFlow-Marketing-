// The shell: one scene, one deck, one dock. Screens swap inside the deck;
// the camera pushes in and the rings move to the new screen's anchor.
import { createScene } from './scene.js';
import { start, onFrame, flip, enter, reduced, run } from './motion.js';
import { ctx, icon } from './ui.js';
import EN from './strings-en.js';
import AR from './strings-ar.js';
import * as S from './screens.js';

const q = new URLSearchParams(location.search);
const lang = q.get('lang') === 'ar' ? 'ar' : 'en';
const H = document.documentElement;
H.lang = lang; H.dir = lang === 'ar' ? 'rtl' : 'ltr';
ctx.lang = lang;
const dict = Object.assign({}, S.strings.en, EN);
const dictAr = Object.assign({}, S.strings.ar, AR);
ctx.t = (k) => (lang === 'ar' ? dictAr : dict)[k] ?? dict[k] ?? k;
ctx.n = (x) => (lang === 'ar'
  ? String(x).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]) : String(x));
ctx.state = q.get('state') || '';
ctx.q = q;
ctx.go = (to) => { location.hash = '#/' + to; };
ctx.sheet = (o) => sheet(o);
let live = {};
function caption() {
  const el = document.querySelector('.ringcap');
  if (!el) return;
  const n = (k, v) => ctx.t(k).replace('{n}', ctx.n(v));
  const p = [];
  if (live.stage > 0) p.push(n('rc_stage', Math.ceil(live.stage * 7)));
  if (live.concepts > 0) p.push(n('rc_con', Math.round(live.concepts * 5)));
  if (live.clock > 0) p.push(n('rc_clk', Math.round(live.clock * 100)));
  el.innerHTML = p.map((x) => `<span>${x}</span>`).join('');
}
ctx.ring = (s) => { live = { ...live, ...s }; scene.setState(s); caption(); };

const app = document.getElementById('app');
function sheet(o) {
  const sc = document.createElement('div'); sc.className = 'scrim';
  const el = document.createElement('div'); el.className = 'sheet glass';
  el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true');
  el.innerHTML = `<h2 class="title">${o.title}</h2><p class="mid">${o.text}
    </p><div class="sacts">${o.actions.map((a, i) => `<button
    class="pillbtn press ${a.main ? 'main' : 'quiet'}" data-i="${i}">
    <span>${a.label}</span></button>`).join('')}</div>`;
  document.body.append(sc, el);
  const close = () => { run((p) => {
    sc.style.opacity = 1 - p; el.style.opacity = 1 - p;
  }).then(() => { sc.remove(); el.remove(); }); };
  run((p) => { sc.style.opacity = p; el.style.opacity = p;
    el.style.transform = `translate(-50%,calc(-50% + ${(1 - p) * 24}px))`; });
  sc.onclick = close;
  el.querySelectorAll('button').forEach((b) => { b.onclick = () => {
    const a = o.actions[+b.dataset.i]; close(); if (a.fn) a.fn(); }; });
  el.querySelector('button').focus();
}
const scene = createScene(document.getElementById('space'),
  document.getElementById('rings'));
scene.dir(lang === 'ar' ? -1 : 1);

const NAV = [['home', 'home', 'nav_home'], ['progress', 'orders', 'nav_orders'],
  ['chat', 'msg', 'nav_chat'], ['support', 'help', 'nav_help']];
const OWN = { home: 'home', progress: 'progress', concepts: 'progress',
  payment: 'progress', approvals: 'progress', delivery: 'progress',
  chat: 'chat', support: 'support' };

function chrome() {
  const sw = (code, label) => `<button type="button" lang="${code}" `
    + `aria-pressed="${code === lang}" data-lang="${code}">`
    + `${code === lang ?
      '<i class="hl-pill" data-layout-id="lang-hl"></i>' : ''}`
    + `<span style="position:relative">${label}</span></button>`;
  app.innerHTML = `<div class="stage"><section class="deck glass" id="deck">`
    + `<header class="bar"><img src="assets/mubinflow-wordmark-paper.svg" `
    + `alt="MubinFlow"><div class="pillsw" role="group">${sw('en', 'English')}`
    + `${sw('ar', 'العربية')}</div><span class="avatar">${ctx.t('av')}`
    + `</span></header><main id="view"></main></section></div>`
    + `<div class="dockwrap"><nav class="dock" id="dock"></nav></div>`;
  app.querySelectorAll('[data-lang]').forEach((b) => {
    b.onclick = () => {
      q.set('lang', b.dataset.lang);
      location.search = q.toString();
    };
  });
}

function dock(route) {
  const el = document.getElementById('dock');
  el.hidden = route === 'signin';
  el.innerHTML = NAV.map(([to, ic, k]) => `<a href="#/${to}" `
    + `${OWN[route] === to ? 'aria-current="page"' : ''}>`
    + `${icon(ic, '', 20)}<span>${ctx.t(k)}</span>`
    + `${OWN[route] === to ?
      '<i class="dockdot" data-layout-id="dockdot"></i>' : ''}`
    + '</a>').join('');
}

let cur = '';
function render() {
  const route = (location.hash.slice(2).split('?')[0]) || 'signin';
  const scr = S.screens[route] || S.screens.home;
  const view = document.getElementById('view');
  const first = !cur;
  flip.snap(app);
  document.getElementById('deck').dataset.screen = route;
  view.innerHTML = scr.render(ctx);
  dock(route);
  scr.bind?.(view, ctx);
  flip.play(app);
  const anchor = view.querySelector('[data-ring]');
  live = { ...(scr.ring || {}) };
  scene.setState(live);
  if (anchor && route !== 'home') {
    anchor.style.position = 'relative';
    anchor.insertAdjacentHTML('beforeend',
      '<div class="ringcap sm mid" aria-live="polite"></div>');
    caption();
  }
  placeRings(anchor);
  if (!first || true) scene.push();
  view.querySelectorAll('[data-in]').forEach((e, i) => enter(e, i));
  cur = route;
}

function placeRings(anchor) {
  if (!anchor) { scene.anchor(null); return; }
  const a = anchor;
  const r = a.getBoundingClientRect();
  const warm = r.top + r.height * .92;
  scene.anchor(r, anchor ? .47 : .5, !anchor,
    [(r.left + r.width / 2) / innerWidth, 1 - warm / innerHeight]);
}

chrome();
addEventListener('hashchange', render);
addEventListener('resize', () => {
  const a = document.querySelector('[data-ring]');
  placeRings(a); scene.snap();
});
if (!reduced && matchMedia('(pointer:fine)').matches) {
  addEventListener('pointermove', (e) => scene.look(
    e.clientX / innerWidth - .5, e.clientY / innerHeight - .5));
}
let k = 0;
onFrame((t, dt) => {
  scene.update(t, dt);
  if ((k++ & 1) === 0) app.style.setProperty('--ea',
    `${(scene.edge() * 57.3 + 200) % 360}deg`);
});
if (!location.hash) location.hash = '#/' + (q.get('go') || 'home');
else render();
start();
window.__mf = { scene, render, ctx };
