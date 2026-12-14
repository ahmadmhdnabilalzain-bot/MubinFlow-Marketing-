// Pointer light: writes --mx and --my on any [data-light] element.
// One delegated listener; no per-element handlers, no layout reads
// beyond one getBoundingClientRect per move.

function place(el, e) {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export function initLight(root = document) {
  const target = (e) => e.target.closest?.('[data-light]');
  root.addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const el = target(e);
    if (el) place(el, e);
  }, { passive: true });
  // Touch has no hover: put the light where the finger lands.
  root.addEventListener('pointerdown', (e) => {
    const el = target(e);
    if (el) place(el, e);
  }, { passive: true });
}
