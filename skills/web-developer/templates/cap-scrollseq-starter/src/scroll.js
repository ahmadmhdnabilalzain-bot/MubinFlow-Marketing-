// One clock: Lenis smooths the scroll, our loop reads progress 0..1.
import Lenis from 'lenis';

export function startScroll(onFrame) {
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  let stop = false;
  const loop = (now) => {
    if (stop) return;
    lenis.raf(now);
    const p = lenis.limit > 0 ? lenis.scroll / lenis.limit : 0;
    onFrame(Math.min(1, Math.max(0, p)), now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return { lenis, destroy: () => { stop = true; lenis.destroy(); } };
}

export const reducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export function query() {
  const q = new URLSearchParams(location.search);
  return {
    get: (k, d) => q.get(k) ?? d,
    num: (k, d) => (q.has(k) ? +q.get(k) : d),
  };
}
