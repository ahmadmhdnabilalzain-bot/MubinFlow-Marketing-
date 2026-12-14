import Lenis from 'lenis';
import { state } from './state.js';

// Beat starts as a share of the stage scroll. No GSAP: Lenis smooths
// the scroll and this file maps it to a 0..1 progress.
const CUT = [0, 0.14, 0.3, 0.46, 0.64, 0.84];

export function initScroll(frame) {
  const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
  const loop = (t) => { lenis.raf(t); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);

  const beats = [...frame.querySelectorAll('[data-beat]')];
  const stage = frame.parentElement;
  const box = document.getElementById('approve');
  function reset() {
    state.approved = false;
    if (!box) return;
    box.classList.remove('is-done');
    box.querySelector('.ap-done').hidden = true;
  }
  let shown = -1;
  function show(i) {
    if (i === shown) return;
    shown = i; state.beat = i;
    if (i < 4) reset();
    beats.forEach((b) => {
      const on = +b.dataset.beat === i;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  function update() {
    const r = stage.getBoundingClientRect();
    const span = Math.max(1, r.height - innerHeight);
    const p = Math.min(1, Math.max(0, -r.top / span));
    state.p = p;
    let i = 0;
    CUT.forEach((c, k) => { if (p >= c) i = k; });
    show(i);
  }
  lenis.on('scroll', update);
  addEventListener('scroll', update, { passive: true });
  update();

  if (matchMedia('(hover: hover)').matches) {
    frame.querySelectorAll('.btn').forEach((b) => {
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.2;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        b.style.transform = `translate(${x}px,${y}px)`;
      });
      b.addEventListener('pointerleave', () => {
        b.style.transform = '';
      });
    });
  }
  document.querySelectorAll('a[href^="#"]').forEach((a) => {
    a.addEventListener('click', (e) => {
      const el = document.querySelector(a.getAttribute('href'));
      if (!el) return;
      e.preventDefault();
      lenis.scrollTo(el, { duration: 1.6 });
    });
  });
  return lenis;
}
