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
