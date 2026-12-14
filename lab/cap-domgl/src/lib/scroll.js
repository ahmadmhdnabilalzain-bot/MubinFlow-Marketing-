import Lenis from 'lenis';

// One clock: Lenis is stepped by OUR loop (autoRaf false) so scroll,
// rect reads and GL draws happen in the same frame. That is what keeps
// the canvas locked to the DOM with no drift.
export function createScroll() {
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  const s = { lenis, velocity: 0 };
  s.raf = (now) => {
    lenis.raf(now);
    const target = Math.max(-1, Math.min(1, lenis.velocity / 40));
    s.velocity += (target - s.velocity) * 0.15;
  };
  s.lock = () => lenis.stop();
  s.unlock = () => lenis.start();
  return s;
}
