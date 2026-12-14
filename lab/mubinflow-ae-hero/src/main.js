import './styles/tokens.css';
import './styles/base.css';
import './styles/hero.css';
import './styles/panels.css';
import './styles/index.css';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SECTORS } from './data/sectors.js';
import { ordered } from './layout.js';
import { gpuLooksWeak } from './gpu.js';

const root = document.documentElement;
const params = new URLSearchParams(location.search);
const mode = params.get('mode'); // 'poster' | '3d' (forces, for testing)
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

function wireScroll() {
  gsap.registerPlugin(ScrollTrigger);
  lenis = new Lenis({ lerp: 0.085, wheelMultiplier: 0.9 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
  $$('.panel').forEach((p) => ScrollTrigger.create({
    trigger: p, start: 'top 65%', once: true,
    onEnter: () => p.classList.add('in'),
  }));
  const dots = $$('.rail a');
  $$('[data-chapter]').forEach((el, i) => ScrollTrigger.create({
    trigger: el, start: 'top 55%', end: 'bottom 55%',
    onToggle: (s) => s.isActive && dots.forEach((d, j) =>
      d.classList.toggle('on', i === j)),
  }));
  gsap.to('.hero-copy', {
    yPercent: -14, ease: 'none',
    scrollTrigger: { trigger: '.hero', start: 'top top',
      end: 'bottom top', scrub: true },
  });
  ScrollTrigger.create({
    start: 0, end: 'max',
    onUpdate: () => world?.setProgress(chapterPosition()),
  });
  ScrollTrigger.create({
    trigger: '.index', start: 'top top',
    onToggle: (s) => world?.setActive(!s.isActive),
  });
  ScrollTrigger.addEventListener('refresh', measure);
  addEventListener('resize', () => ScrollTrigger.refresh());
}

async function loadWorld() {
  const canvas = document.getElementById('world');
  if (gpuLooksWeak() && mode !== '3d') return;
  const mod = await import('./scene/index.js');
  const names = Object.fromEntries(sectors.map((s) => [s.id,
    document.querySelector(`#s-${s.id} .sec`).textContent]));
  const phone = innerWidth < 760 || (navigator.deviceMemory || 4) <= 2;
  world = mod.createWorld({
    canvas, sectors, rtl, names, tagsEl: document.getElementById('tags'),
    avoid: () => document.querySelector('.hero-copy'),
    quality: params.get('q') || (phone ? 'mid' : 'high'),
    force: mode === '3d', pickable: matchMedia('(pointer: fine)').matches,
    onReady: () => root.classList.add('has-3d'),
    onFail: () => { root.classList.remove('has-3d'); world?.dispose(); },
  });
  world.setProgress(chapterPosition());
  world.start();
  addEventListener('pointermove', (e) => world.setPointer(
    (e.clientX / innerWidth) * 2 - 1, -(e.clientY / innerHeight) * 2 + 1));
  const stage = document.querySelector('.stage');
  if (matchMedia('(pointer: fine)').matches) {
    addEventListener('click', () => {
      const id = world?.hovered();
      if (id) goTo(`#s-${id}`);
    });
  }
  stage.dataset.ready = '1';
}

function boot() {
  wireLinks();
  measure();
  if (reduced) return; // static poster, no smooth scroll, no canvas
  wireScroll();
  if (mode === 'poster') return;
  const later = () => loadWorld().catch((e) => console.warn('3D off', e));
  addEventListener('load', () => (self.requestIdleCallback
    ? requestIdleCallback(later, { timeout: 1500 })
    : setTimeout(later, 400)));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else boot();
