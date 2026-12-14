// Custom cursor: an exact dot (no lag, so aiming stays precise) plus a
// lagging ring. Mouse only; never created for touch, reduced motion off
// the lag, forced-colors off entirely. Never hides the text cursor.
import { Spring } from './spring.js';

export function initCursor() {
  const ok = matchMedia('(hover: hover) and (pointer: fine)').matches
    && !matchMedia('(forced-colors: active)').matches;
  if (!ok) return null;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ring = el('cursor-ring'), dot = el('cursor-dot');
  const sx = new Spring(0, still ? 0.001 : 0.09);
  const sy = new Spring(0, still ? 0.001 : 0.09);
  let raf = 0, last = 0, shown = false;
  const tick = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    ring.style.transform =
      `translate3d(${sx.step(dt)}px,${sy.step(dt)}px,0)`;
    raf = sx.moving || sy.moving ? requestAnimationFrame(tick) : 0;
    if (!raf) last = 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    if (!shown) {
      shown = true; sx.value = e.clientX; sy.value = e.clientY;
      document.documentElement.classList.add('has-cursor');
    }
    sx.target = e.clientX; sy.target = e.clientY;
    dot.style.transform = `translate3d(${e.clientX}px,${e.clientY}px,0)`;
    const t = e.target.closest?.('a,button,[data-cursor]');
    ring.dataset.state = t ? (t.dataset.cursor || 'link') : '';
    ring.dataset.label = t?.dataset.cursorLabel || '';
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  addEventListener('pointerdown', () => ring.classList.add('down'));
  addEventListener('pointerup', () => ring.classList.remove('down'));
  document.documentElement.addEventListener('pointerleave', () => {
    document.documentElement.classList.remove('has-cursor');
    shown = false;
  });
  return { ring, dot };
}

function el(cls) {
  const d = document.createElement('div');
  d.className = cls;
  d.setAttribute('aria-hidden', 'true');
  document.body.append(d);
  return d;
}
