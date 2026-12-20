// Native scroll drives one number: scroll progress 0..1 over about 300vh.
// The page keeps its own scroll; we only read it (no scroll takeover).
import { reduced, fixedScroll } from './params.js';

export const scroll = { target: fixedScroll ?? 0, value: fixedScroll ?? 0 };

const progress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  return max > 0 ? Math.min(1, Math.max(0, scrollY / max)) : 0;
};

export function startScroll() {
  if (reduced || fixedScroll !== null) return () => {};
  const read = () => { scroll.target = progress(); };
  addEventListener('scroll', read, { passive: true });
  read();
  return () => removeEventListener('scroll', read);
}

// Damped follow, called every frame by whoever needs the smooth value.
export function stepScroll(dt) {
  scroll.value += (scroll.target - scroll.value) * (1 - Math.exp(-dt * 4));
  return scroll.value;
}
