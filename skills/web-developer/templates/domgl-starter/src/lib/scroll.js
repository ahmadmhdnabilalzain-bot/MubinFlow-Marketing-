// One clock: our loop reads native scroll each frame, so scroll, rect
// reads and GL draws happen in the same frame. The page keeps its own
// scroll; nothing takes it over.
export function createScroll() {
  const s = { velocity: 0, locked: false };
  let lastY = scrollY;
  let lastT = 0;
  s.raf = (now) => {
    const dt = Math.max(1, now - (lastT || now - 16.7));
    const v = (scrollY - lastY) / dt * 16.7;
    lastY = scrollY;
    lastT = now;
    const target = Math.max(-1, Math.min(1, v / 40));
    s.velocity += (target - s.velocity) * 0.15;
  };
  s.lock = () => {
    s.locked = true;
    document.documentElement.style.overflow = 'hidden';
  };
  s.unlock = () => {
    s.locked = false;
    document.documentElement.style.overflow = '';
  };
  return s;
}
