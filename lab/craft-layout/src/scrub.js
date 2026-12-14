// Scroll-scrubbed deck. Progress p in 0..1 over the tall wrapper maps to
// a step per frame; each frame gets --in (0..1 entering) and --gone.
// No library: one passive scroll listener + rAF. Reduced motion shows
// the frames as a plain stack (CSS below) and skips the listener.
export function scrubDeck(wrap) {
  const frames = [...wrap.querySelectorAll('.deck .frame')];
  const caps = [...wrap.querySelectorAll('.caption span')];
  const dots = [...wrap.querySelectorAll('.dots i')];
  const n = frames.length;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const render = () => {
    const r = wrap.getBoundingClientRect();
    const total = r.height - innerHeight;
    const p = Math.min(1, Math.max(0, -r.top / total));
    const x = p * (n - 1);
    frames.forEach((f, i) => {
      const d = x - i;
      f.style.setProperty('--in', Math.min(1, Math.max(0, d + 1)));
      f.style.setProperty('--gone', d > 1 ? 1 : 0);
      f.style.zIndex = i;
    });
    const k = Math.round(x);
    caps.forEach((c, i) => c.classList.toggle('on', i === k));
    dots.forEach((c, i) => c.classList.toggle('on', i <= k));
  };
  if (reduce) { wrap.style.height = 'auto'; wrap.classList.add('flat'); }
  let q = 0;
  addEventListener('scroll', () => q || (q = requestAnimationFrame(() => {
    q = 0; render(); })), { passive: true });
  addEventListener('resize', render); render();
}
