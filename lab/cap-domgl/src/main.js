import { glAllowed, setGl } from './lib/support.js';

const $ = (s) => document.querySelector(s);
const params = new URLSearchParams(location.search);
const heroEl = $('#hero');

async function boot() {
  if (!glAllowed()) return plainMode();
  const which = params.get('engine') === 'three' ? 'three' : 'ogl';
  try {
    const { createEngine } = await (which === 'three'
      ? import('./engines/three.js') : import('./engines/ogl.js'));
    const { startGallery } = await import('./gallery.js');
    const canvas = $('#gl');
    const phone = innerWidth < 700;
    const engine = createEngine(canvas, { segments: phone ? 12 : 24 });
    const app = await startGallery({
      engine, canvas, root: $('#grid'), heroEl,
    });
    setGl(true);
    $('#badge').textContent = `WEBGL · ${engine.name.toUpperCase()}`;
    window.__app = app;
  } catch (err) {
    console.warn('GL layer failed, DOM images stay', err);
    setGl(false);
    plainMode();
  }
}

// No GL: the DOM images are the whole experience. The click opens a
// simple CSS fade of the same image, so no feature is lost.
function plainMode() {
  setGl(false);
  const img = heroEl.querySelector('.hero__img');
  document.querySelectorAll('[data-plane]').forEach((a) => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      img.src = a.querySelector('img').src;
      heroEl.querySelector('h2').textContent = a.dataset.title;
      heroEl.hidden = false;
      heroEl.dataset.state = 'open';
      heroEl.focus();
    });
  });
  heroEl.querySelector('[data-close]').addEventListener('click', () => {
    heroEl.hidden = true;
  });
  addEventListener('keydown', (e) => {
    if (e.key === 'Escape') heroEl.hidden = true;
  });
}

boot();

// Staggered entrances for DOM text (the GL tiles move with scroll).
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.2 });
document.querySelectorAll('.rise').forEach((el) => io.observe(el));
