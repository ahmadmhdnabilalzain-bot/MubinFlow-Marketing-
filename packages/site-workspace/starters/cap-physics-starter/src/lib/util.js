// Seeded random (mulberry32) so stills and tests are repeatable.
export function rng(seed = 7) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const params = () => new URLSearchParams(location.search);

export function note(text) {
  const el = document.querySelector('[data-note]');
  if (el) el.textContent = text;
}

// Run `frame(dt)` on rAF until it returns false (idle). Returns wake().
export function demandLoop(frame) {
  let raf = 0, last = 0;
  const tick = (now) => {
    const dt = last ? (now - last) / 1000 : 1 / 60;
    last = now;
    raf = frame(dt) === false ? 0 : requestAnimationFrame(tick);
    if (!raf) last = 0;
  };
  return () => { if (!raf) raf = requestAnimationFrame(tick); };
}
