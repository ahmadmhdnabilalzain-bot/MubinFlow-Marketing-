// Frame loop that sleeps when the canvas is off screen or the tab is

export function startLoop(canvas, frame) {
  let visible = true;
  let raf = 0;
  let last = performance.now();
  const tick = (now) => {
    raf = requestAnimationFrame(tick);
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    frame(dt, now / 1000);
  };
  const sync = () => {
    const run = visible && !document.hidden;
    if (run && !raf) {
      last = performance.now();
      raf = requestAnimationFrame(tick);
    }
    if (!run && raf) { cancelAnimationFrame(raf); raf = 0; }
  };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; sync(); },
    { threshold: 0 }).observe(canvas);
  document.addEventListener('visibilitychange', sync);
  sync();
  return { get running() { return raf !== 0; } };
}
