// Lenis drives one number: scroll progress 0..1 over about 300vh.
import Lenis from 'lenis';
import { reduced, fixedScroll } from './params.js';

export const scroll = { target: fixedScroll ?? 0, value: fixedScroll ?? 0 };

export function startScroll() {
  if (reduced || fixedScroll !== null) return () => {};
  const lenis = new Lenis({ lerp: 0.085, smoothWheel: true });
  lenis.on('scroll', ({ progress }) => { scroll.target = progress; });
  let id = 0;
  const raf = (t) => { lenis.raf(t); id = requestAnimationFrame(raf); };
  id = requestAnimationFrame(raf);
  return () => { cancelAnimationFrame(id); lenis.destroy(); };
}

// Damped follow, called every frame by whoever needs the smooth value.
export function stepScroll(dt) {
  scroll.value += (scroll.target - scroll.value) * (1 - Math.exp(-dt * 4));
  return scroll.value;
}
