// Cursor companion: a ring that trails the pointer and names what a
// link will do. Native cursor stays. Fine pointers only.
import { reduced } from './motion';

export function initCursor(): void {
  if (!matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  const el = document.createElement('div');
  el.className = 'cursor';
  el.setAttribute('aria-hidden', 'true');
  el.dataset.hidden = '';
  el.innerHTML = '<i></i><span></span>';
  document.body.append(el);
  const word = el.querySelector('span') as HTMLSpanElement;
  let x = 0, y = 0, tx = 0, ty = 0, raf = 0;
  const tick = () => {
    const k = reduced() ? 1 : 0.2;
    x += (tx - x) * k;
    y += (ty - y) * k;
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.1
      ? requestAnimationFrame(tick) : 0;
  };
  addEventListener('pointermove', (e) => {
    if (e.pointerType === 'touch') return;
    tx = e.clientX;
    ty = e.clientY;
    delete el.dataset.hidden;
    const hit = (e.target as Element).closest<HTMLElement>('[data-cursor]');
    if (hit) word.textContent = hit.dataset.cursor ?? '';
    el.toggleAttribute('data-on', !!hit);
    if (!raf) raf = requestAnimationFrame(tick);
  }, { passive: true });
  addEventListener('pointerdown', () => el.setAttribute('data-down', ''));
  addEventListener('pointerup', () => el.removeAttribute('data-down'));
  document.addEventListener('pointerleave', () => {
    el.dataset.hidden = '';
  });
}
