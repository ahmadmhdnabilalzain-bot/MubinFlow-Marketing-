import Lenis from 'lenis';
import { reduced, still } from './env.js';

/** One clock for smooth scroll and every animation (no second rAF). */
export function startLoop(tick) {
  const lenis = reduced || still ? null : new Lenis({ lerp: 0.1 });
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    lenis?.raf(now);
    tick(dt, lenis ? lenis.velocity : 0, still ? 2.4 : now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return lenis;
}

/** Scroll progress (0..1) of `el` while it is pinned/scrolled through. */
export function sectionProgress(el) {
  const r = el.getBoundingClientRect();
  const span = r.height - innerHeight;
  return span <= 0 ? 0 : Math.min(1, Math.max(0, -r.top / span));
}
