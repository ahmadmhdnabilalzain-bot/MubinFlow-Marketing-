import Lenis from 'lenis';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { state } from './state.js';

gsap.registerPlugin(ScrollTrigger);
const CUT = [0, 0.2, 0.42, 0.64, 0.84];

export function initScroll(frame) {
  const lenis = new Lenis({ duration: 1.2, smoothWheel: true });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);

  const beats = [...frame.querySelectorAll('.beat')];
  const ticks = [...frame.querySelectorAll('.ticks i')];
  const stage = frame.parentElement;
  let shown = -1;
  function show(i) {
    if (i === shown) return;
    shown = i; state.beat = i;
    beats.forEach((b, k) => {
      const on = k === i;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-hidden', on ? 'false' : 'true');
    });
  }
  ScrollTrigger.create({
    trigger: stage, start: 'top top', end: 'bottom bottom',
    onUpdate: (s) => {
      const p = s.progress; state.p = p;
      let i = 0;
      CUT.forEach((c, k) => { if (p >= c) i = k; });
      show(i);
    },
  });

  // The 31 ticks light up one by one, then follow the scroll.
  const fill = { n: 0 };
  gsap.to(fill, {
    n: 31, duration: 1.9, delay: 0.3, ease: 'power2.out',
    onUpdate: () => ticks.forEach((t, k) => {
      t.classList.toggle('on', k < Math.round(fill.n));
    }),
  });

  // Magnetic buttons.
  if (matchMedia('(hover: hover)').matches) {
    frame.querySelectorAll('.btn').forEach((b) => {
      const mx = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3' });
      const my = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3' });
      b.addEventListener('pointermove', (e) => {
        const r = b.getBoundingClientRect();
        mx((e.clientX - r.left - r.width / 2) * 0.22);
        my((e.clientY - r.top - r.height / 2) * 0.3);
      });
      b.addEventListener('pointerleave', () => { mx(0); my(0); });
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
