// Decides whether the WebGL layer may run at all. The DOM images are
// always the baseline; GL is an enhancement.
export const reducedMotion = () =>
  matchMedia('(prefers-reduced-motion: reduce)').matches;

export function lowTier() {
  const mem = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;
  return mem <= 2 || cores <= 2;
}

export function hasWebgl() {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch (e) {
    return false;
  }
}

export function glAllowed() {
  const force = new URLSearchParams(location.search).get('gl');
  if (force === 'off') return false;
  return !reducedMotion() && !lowTier() && hasWebgl();
}

// `data-gl` on <html> drives the CSS: images hide only once GL owns them.
export const setGl = (on) => {
  document.documentElement.dataset.gl = on ? 'on' : 'off';
};
