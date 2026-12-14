// Lenis scroll progress, driven from our own render loop (no autoRaf).
import Lenis from 'lenis';

export function makeScroll() {
  const lenis = new Lenis({ lerp: 0.1, autoRaf: false });
  window.__lenis = lenis; // tools drive scroll through it
  return { lenis,
    progress(now) {
      lenis.raf(now);
      if (!lenis.limit) return 0;
      return Math.min(1, Math.max(0, lenis.scroll / lenis.limit));
    } };
}

// Stills path: reduced motion, software GL or no WebGL. Shows one
// designed still per chapter and never boots three.js.
export function showStills() {
  document.body.dataset.mode = 'stills';
  window.__ready = true;
}

const stillParam = () => new URLSearchParams(location.search).get('still');
// ?still=N pins the sequence at chapter N's hold (for captures).
export const pinnedChapter = () => {
  const s = stillParam();
  return s === null ? null : +s;
};

// ?bare hides the copy so a still can be exported without baked text.
if (new URLSearchParams(location.search).has('bare')) {
  document.documentElement.classList.add('bare');
}
