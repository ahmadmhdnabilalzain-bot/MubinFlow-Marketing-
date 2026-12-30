// Staged entrance for [data-enter]. Reduced motion: opacity only.
import { animate, reduced } from './motion';

export function enter(): void {
  const els = document.querySelectorAll<HTMLElement>('[data-enter]');
  els.forEach((el, i) => {
    const y = reduced() ? 0 : 22;
    animate(el, { opacity: [0, 1], y: [y, 0] },
      { duration: 0.7, delay: 0.06 * i, ease: [0.25, 1, 0.5, 1] });
  });
}
