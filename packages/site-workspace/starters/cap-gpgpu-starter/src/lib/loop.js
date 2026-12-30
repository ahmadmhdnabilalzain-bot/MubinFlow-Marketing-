// Frame loop that sleeps when the canvas is off screen or the tab is
// hidden. ?still=1 skips the loop: tools drive `window.__api.step(n)`.
export const isStill = () => new URLSearchParams(location.search)
  .has('still');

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

// Fixed-step runner for stills: n steps of 1/60 s, then one render.
export function stepper(update, render) {
  let t = 0;
  return (n = 1) => {
    for (let i = 0; i < n; i += 1) { t += 1 / 60; update(1 / 60, t); }
    render();
  };
}
