// The first screen's depth under a mouse: where the pointer stands, from
// -1 to 1 each way, set on the screen for its CSS. Touch, a pen and
// reduced motion are left alone; leaving puts the stacks back to rest.
(() => {
  const hero = document.querySelector('.hero.st');
  if (!hero) return;
  // asked on a move, never at load: asking makes the browser lay out the
  // whole page before it has painted
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const set = (x, y) => {
    hero.style.setProperty('--px', x);
    hero.style.setProperty('--py', y);
  };
  const at = (v, from, size) => (((v - from) / size) * 2 - 1).toFixed(3);
  hero.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse' || still()) return;
    const r = hero.getBoundingClientRect();
    set(at(e.clientX, r.left, r.width), at(e.clientY, r.top, r.height));
  }, { passive: true });
  hero.addEventListener('pointerleave', () => set(0, 0));
})();
