// Staged entrance: elements marked [data-enter] rise in sequence.
// Reduced motion: opacity only. No script: they are simply visible.
import { animate, reduced } from './motion.js';

export function enter(root = document) {
  const els = [...root.querySelectorAll('[data-enter]')];
  els.forEach((el, i) => {
    const y = reduced() ? 0 : 22;
    animate(el, { opacity: [0, 1], y: [y, 0] },
      { duration: 0.7, delay: 0.06 * i, ease: [0.25, 1, 0.5, 1] });
  });
}
