// Pointer light: writes --mx and --my on any [data-light] element.
// One delegated listener, one rect read per move.
function place(el: HTMLElement, e: PointerEvent): void {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', `${e.clientX - r.left}px`);
  el.style.setProperty('--my', `${e.clientY - r.top}px`);
}

export function initLight(): void {
  const hit = (e: Event) =>
    (e.target as Element | null)?.closest<HTMLElement>('[data-light]');
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    const el = hit(e);
    if (el) place(el, e);
  }, { passive: true });
  // Touch has no hover: put the light where the finger lands.
  addEventListener('pointerdown', (e) => {
    const el = hit(e);
    if (el) place(el, e);
  }, { passive: true });
}
