import { reduced, still } from './env.js';

/** One clock for every animation; scroll velocity is read, not taken. */
export function startLoop(tick) {
  let last = performance.now();
  let lastY = scrollY;
  const frame = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const v = (scrollY - lastY) / Math.max(dt, 0.001) / 60;
    const velocity = reduced || still ? 0 : v;
    lastY = scrollY;
    tick(dt, velocity, still ? 2.4 : now / 1000);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
  return null;
}
