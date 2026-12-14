// Lenis smooth scroll, off for reduced motion. Route changes reset it.
import Lenis from 'lenis';

let lenis = null;
export function smooth() {
  if (lenis || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return lenis;
  }
  lenis = new Lenis({ lerp: 0.1, autoRaf: true });
  return lenis;
}

/** Jump without easing: for new pages and back/forward restores. */
export function jump(y) {
  if (!lenis) return scrollTo(0, y);
  lenis.resize();   // new page height first, or the target is clamped
  lenis.scrollTo(y, { immediate: true, force: true });
}
