// Environment flags shared by every demo. Test hooks come from the URL:
//   ?still=1  freeze motion (used by the screenshot tool)
//   ?p=0.5    pin scroll progress, 0..1 (still mode only)
//   ?reduce=1 force the reduced-motion path without an OS setting
export const q = new URLSearchParams(location.search);
export const reduced =
  matchMedia('(prefers-reduced-motion: reduce)').matches || q.has('reduce');
export const coarse = matchMedia('(pointer: coarse)').matches;
export const still = q.has('still');
export const pinned = q.has('p') ? Number(q.get('p')) : null;

export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const ease = (t) => t * t * (3 - 2 * t);

/** Fonts must be loaded before anything is measured or split. */
export async function ready(fn) {
  await document.fonts.ready;
  document.documentElement.classList.add('js');
  await fn?.();
  requestAnimationFrame(() => { window.__ready = true; });
}
