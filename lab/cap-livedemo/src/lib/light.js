// Feed pointer position to `.lit` and `.sweep` elements as --mx, --my.
// One delegated listener for the whole page; no per-element handlers.

export function initLight(root = document) {
  root.addEventListener('pointermove', (e) => {
    const el = e.target.closest?.('.lit, .sweep');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  }, { passive: true });
}

/** Number the entering elements so CSS can stagger them. */
export function stagger(root = document) {
  root.querySelectorAll('.enter').forEach((n, i) =>
    n.style.setProperty('--i', i));
}
