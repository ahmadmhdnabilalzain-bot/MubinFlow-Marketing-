import { animate, stagger, inView } from 'motion';
import { reduced, still } from './env.js';

const EASE = [0.2, 0.7, 0.1, 1];

/**
 * Slide each line up out of its mask, staggered. `axis` is "y" for
 * Latin and "x" with a sign for right-to-left. Reduced motion shows the
 * final state at once.
 */
export function revealLines(lines, { delay = 0, axis = 'y', from = 110 } = {}) {
  if (reduced || still) return;
  const prop = axis === 'x' ? 'translateX' : 'translateY';
  const start = `${prop}(${from}%)`;
  lines.forEach((l) => { l.style.transform = start; });
  return animate(lines, { transform: [start, `${prop}(0%)`] },
    { duration: 1.0, ease: EASE, delay: stagger(0.09, { startDelay: delay }) });
}

/** Run the reveal when the block first scrolls into view. */
export function revealOnView(node, lines, opts) {
  if (reduced || still) return;
  const prop = opts?.axis === 'x' ? 'translateX' : 'translateY';
  const from = opts?.from ?? 110;
  lines.forEach((l) => {
    l.style.transform = `${prop}(${from}%)`;
  });
  inView(node, () => { revealLines(lines, opts); }, { amount: 0.35 });
}
