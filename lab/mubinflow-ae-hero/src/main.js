import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/panels.css';
import './styles/index.css';
import './styles/polish.css';
import Lenis from 'lenis';
import { SECTORS } from './data/sectors.js';
import { ordered } from './layout.js';
import { gpuLooksWeak } from './gpu.js';

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const mode = params.get('mode'); // 'poster' | '3d' (forces, for testing)
const SPLIT = '(min-aspect-ratio: 1/1) and (min-width: 900px)';
const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rtl = root.dir === 'rtl';
const sectors = ordered(SECTORS);
const $$ = (q, el = document) => [...el.querySelectorAll(q)];

let lenis = null;
let world = null;
let centres = [];

function measure() {
  centres = $$('[data-chapter]').map((el) => {
    const r = el.getBoundingClientRect();
    return r.top + scrollY + r.height / 2;
  });
}

// Where the camera should be, as a float along the chapters.
function chapterPosition() {
  const y = scrollY + innerHeight / 2;
  if (y <= centres[0]) return 0;
  for (let i = 1; i < centres.length; i += 1) {
    if (y <= centres[i]) {
      return i - 1 + (y - centres[i - 1]) / (centres[i] - centres[i - 1]);
    }
  }
  return centres.length - 1;
}

function goTo(hash) {
  const el = document.querySelector(hash);
  if (!el) return;
  if (lenis) lenis.scrollTo(el, { offset: 0, duration: 1.6 });
  else el.scrollIntoView({ behavior: 'auto' });
  history.replaceState(null, '', hash);
}

function wireLinks() {
  const select = document.querySelector('select[name=product]');
  const pre = params.get('product');
  if (select && pre) select.value = pre;
  $$('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
    e.preventDefault();
    if (a.dataset.product && select) select.value = a.dataset.product;
    goTo(a.getAttribute('href'));
  }));
  const form = document.querySelector('form.access');
  form?.addEventListener('submit', (e) => {
    e.preventDefault();
    form.querySelector('[data-note]').hidden = false;
  });
}

// Open tools only (LEDGER 4dx): Lenis for the smooth scroll, and our own
// scroll-to-chapter mapping, IntersectionObserver reveals and rail.
function wireScroll() {
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  const frame = (t) => { lenis.raf(t); requestAnimationFrame(frame); };
  requestAnimationFrame(frame);
  const dots = $$('.rail a');
  const chapters = $$('[data-chapter]');
  let live = -1;
  const onScroll = () => {
    const f = chapterPosition();
    world?.setProgress(f);
    const now = Math.round(f);
    if (now !== live) {
      live = now;
      dots.forEach((d, j) => d.classList.toggle('on', j === now));
    }
    const idx = document.querySelector('.index');
    world?.setActive(idx.getBoundingClientRect().top > 0);
  };
  lenis.on('scroll', onScroll);
  addEventListener('scroll', onScroll, { passive: true });
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in');
    io.unobserve(e.target);
  }), { rootMargin: '0px 0px -30% 0px' });
  $$('.panel').forEach((p) => io.observe(p));
  new ResizeObserver(measure).observe(document.body);
  addEventListener('resize', measure);
  onScroll();
  return chapters;
}

// The rendered still is only fetched when the canvas is not coming, so
// the text stays the largest paint on the way in.
function showPoster() { root.classList.add('poster-on'); }

async function loadWorld() {
  const canvas = document.getElementById('world');
  if (gpuLooksWeak() && mode !== '3d') return showPoster();
  const mod = await import('./scene/index.js');
  const names = Object.fromEntries(sectors.map((s) => [s.id,
    document.querySelector(`[data-sector="${s.id}"] .sec`).textContent]));
  const phone = innerWidth < 760 || (navigator.deviceMemory || 4) <= 2;
  world = mod.createWorld({
    canvas, sectors, rtl, names, tagsEl: document.getElementById('tags'),
    avoid: () => document.querySelector('.hero-copy'),
    quality: params.get('q') || (phone ? 'mid' : 'high'),
    chips: { live: document.querySelector('.status.live').textContent,
      soon: document.querySelector('.status.soon').textContent },
    isSplit: () => matchMedia(SPLIT).matches,
    force: mode === '3d', pickable: matchMedia('(pointer: fine)').matches,
    onReady: () => root.classList.add('has-3d'),
    onFail: () => { root.classList.remove('has-3d'); world?.dispose();
      showPoster(); },
  });
  world.setProgress(chapterPosition());
  world.start();
  addEventListener('pointermove', (e) => world.setPointer(
    (e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1));
  const stage = document.querySelector('.stage');
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('click', () => {
      const id = world?.hovered();
      if (id) goTo(`#s-${id}`); // live objects only
    });
  }
  stage.dataset.ready = '1';
}

function wireTilt() {
  document.querySelectorAll('.shot').forEach((el) => {
    el.addEventListener('pointermove', (e) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      el.style.setProperty('--ry', `${(x * 8).toFixed(2)}deg`);
      el.style.setProperty('--rx', `${(-y * 6).toFixed(2)}deg`);
    });
    el.addEventListener('pointerleave', () => {
      el.style.removeProperty('--rx');
      el.style.removeProperty('--ry');
    });
  });
}

function boot() {
  wireLinks();
  wireTilt();
  measure();
  if (reduced) { addEventListener('load', showPoster); return; }
  wireScroll();
  if (mode === 'poster') return showPoster();
  const later = () => loadWorld().catch((e) => console.warn('3D off', e));
  addEventListener('load', () => (self.requestIdleCallback
    ? requestIdleCallback(later, { timeout: 1500 })
    : setTimeout(later, 400)));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else boot();
