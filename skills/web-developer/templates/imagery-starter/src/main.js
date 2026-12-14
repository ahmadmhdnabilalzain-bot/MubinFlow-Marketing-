// Slots: <figure data-slot="hero"> becomes a graded photograph.
// Generated files live in assets/generated/; slots.json says which file
// and which look each slot gets. No file, no slot: the figure stays
// empty and is hidden, never filled with stand-in art.
import cfg from './slots.json';
import { gradeInto, LOOKS } from './slot.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const files = import.meta.glob('../assets/generated/*', {
  eager: true, query: '?url', import: 'default' });
const urlOf = (f) => files[`../assets/generated/${f}`];

function load(url) {
  return new Promise((ok, no) => {
    const i = new Image();
    i.onload = () => ok(i); i.onerror = no; i.src = url;
  });
}

async function mount(fig) {
  const slot = cfg.slots[fig.dataset.slot];
  const url = slot && urlOf(slot.file);
  if (!url) { fig.hidden = true; return; }
  const canvas = fig.querySelector('canvas');
  const look = LOOKS[slot.look];
  const img = await load(url);
  const g = gradeInto(canvas, img, look, cfg.grade, slot.focus,
    fig.dataset.seed ? +fig.dataset.seed : 3);
  canvas.setAttribute('role', 'img');
  canvas.setAttribute('aria-label', slot.alt);
  if (!g) { fig.classList.add('css-look', slot.look); fig.prepend(img);
    img.alt = slot.alt; return; }
  g.draw();
  addEventListener('resize', () => g.draw());
  fig.classList.add('ready');
}

const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  io.unobserve(e.target); mount(e.target);
}), { rootMargin: '400px' });
document.querySelectorAll('[data-slot]').forEach((f) => io.observe(f));

// Scroll choreography: transform and opacity only; none if reduced.
if (!reduce) {
  document.documentElement.classList.add('rv');
  const rv = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    e.target.classList.add('in'); rv.unobserve(e.target);
  }), { threshold: 0.12 });
  document.querySelectorAll('[data-rv]').forEach((el, i) => {
    el.style.setProperty('--i', i % 3); rv.observe(el);
  });
  const par = [...document.querySelectorAll('[data-par]')];
  const tick = () => par.forEach((el) => {
    const r = el.parentElement.getBoundingClientRect();
    const k = (r.top + r.height / 2 - innerHeight / 2) * el.dataset.par;
    el.style.translate = `0 ${k.toFixed(1)}px`;
  });
  addEventListener('scroll', () => requestAnimationFrame(tick),
    { passive: true });
  tick();
}
