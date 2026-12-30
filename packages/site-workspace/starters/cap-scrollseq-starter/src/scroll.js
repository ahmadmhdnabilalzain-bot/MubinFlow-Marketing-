// One clock: our loop reads native scroll progress 0..1 each frame.
export function startScroll(onFrame) {
  let stop = false;
  const loop = (now) => {
    if (stop) return;
    const max = document.documentElement.scrollHeight - innerHeight;
    const p = max > 0 ? scrollY / max : 0;
    onFrame(Math.min(1, Math.max(0, p)), now);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return { destroy: () => { stop = true; } };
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
