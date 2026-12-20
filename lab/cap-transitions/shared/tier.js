// Decides how much scene to run. 'full' animates; 'still' draws one
// frame and re-draws once per route; 'none' shows the CSS gradient.
export function pickTier(win = window) {
  const reduce = win.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const phone = win.matchMedia('(max-width: 640px)').matches;
  const weak = (win.navigator.hardwareConcurrency ?? 8) <= 2;
  const forced = new URLSearchParams(win.location.search).get('tier');
  if (forced) return forced;
  if (!hasWebGL(win)) return 'none';
  if (reduce || weak) return 'still';
  return phone ? 'lite' : 'full';
}

function hasWebGL(win) {
  try {
    const c = win.document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

// Pixel ratio: device ratio capped at 2, and at 1.5 below the full tier.
export function dprFor(tier, win = window) {
  const dpr = Math.min(win.devicePixelRatio, 2);
  return tier === 'full' ? dpr : Math.min(dpr, 1.5);
}

// Calls onChange(false) while the element is off screen or the tab is
// hidden, and onChange(true) when it is back: frames nobody sees are
// never drawn (WebGL budget, 4sh 67).
export function watchVisible(el, onChange) {
  let seen = true;
  let shown = !document.hidden;
  const emit = () => onChange(seen && shown);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    emit();
  }).observe(el);
  document.addEventListener('visibilitychange', () => {
    shown = !document.hidden;
    emit();
  });
}
