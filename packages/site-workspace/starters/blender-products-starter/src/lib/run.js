// Loop helper. ?still=1 renders a few frames then stops (for captures).
// window.__ready flips true after the first frames so tools can wait.
export function run(renderer, frame) {
  const still = new URLSearchParams(location.search).has('still');
  let n = 0;
  const start = performance.now();
  renderer.setAnimationLoop((now) => {
    frame((now - start) / 1000, n);
    n += 1;
    if (n === 3) window.__ready = true;
    if (still && n >= 4) renderer.setAnimationLoop(null);
  });
}

export function note(text) {
  if (!document.querySelector('[data-note]')) return;
  const el = document.querySelector('[data-note]');
  if (el) el.textContent = text;
}
