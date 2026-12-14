import { glAllowed, setGl } from './lib/support.js';

const $ = (s) => document.querySelector(s);
const heroEl = $('#hero');

async function boot() {
  if (!glAllowed()) return plainMode();
  try {
    const { createEngine } = await import('./engine.js');
    const { startGallery } = await import('./gallery.js');
    const phone = innerWidth < 700;
    const engine = createEngine($('#gl'), { segments: phone ? 12 : 24 });
    window.__app = await startGallery({
      engine, canvas: $('#gl'), root: $('#grid'), heroEl,
    });
    setGl(true);
  } catch (err) {
    console.warn('GL layer failed, DOM images stay', err);
    plainMode();
  }
}

// No GL: the DOM images are the whole page; the click opens a CSS fade.
function plainMode() {
  setGl(false);
  const img = heroEl.querySelector('.hero__img');
  const close = () => { heroEl.hidden = true; };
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
  heroEl.querySelector('[data-close]').addEventListener('click', close);
  addEventListener('keydown', (e) => e.key === 'Escape' && close());
}

// Staggered entrances for DOM text (GL tiles move with the scroll).
const io = new IntersectionObserver((es) => es.forEach((e) => {
  if (!e.isIntersecting) return;
  e.target.classList.add('in');
  io.unobserve(e.target);
}), { threshold: 0.2 });
document.querySelectorAll('.rise').forEach((el) => io.observe(el));

boot();
