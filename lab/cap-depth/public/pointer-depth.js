// Pointer depth: writes --px / --py (-1..1) on the rig. Optional layer:
// the scene reads fine without it. Skipped on touch and reduced motion.
(() => {
  const rig = document.getElementById('rig');
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!rig || !fine || calm) return;
  let frame = 0;
  addEventListener('pointermove', (e) => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(() => {
      const nx = e.clientX / innerWidth * 2 - 1;
      const ny = e.clientY / innerHeight * 2 - 1;
      rig.style.setProperty('--px', nx.toFixed(3));
      rig.style.setProperty('--py', ny.toFixed(3));
    });
  }, { passive: true });
})();
