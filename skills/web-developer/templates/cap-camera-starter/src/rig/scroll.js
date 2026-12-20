// Native scroll progress, read from our own render loop. The page keeps
// its own scroll; tools drive it with scrollTo.
export function makeScroll() {
  return {
    progress() {
      const max = document.documentElement.scrollHeight - innerHeight;
      if (max <= 0) return 0;
      return Math.min(1, Math.max(0, scrollY / max));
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
