// One place that decides motion, data and theme state. CSS reads the
// result from html[data-motion] and html[data-data]; JS reads it here.
const mq = (q) => matchMedia(q).matches;

export const store = {
  get(k) { try { return localStorage.getItem(k); } catch { return null; } },
  set(k, v) { try { localStorage.setItem(k, v); } catch { /* blocked */ } },
};

export const osReducesMotion = () => mq('(prefers-reduced-motion: reduce)');

export function motionState() {
  return osReducesMotion() || store.get('motion') === 'reduced'
    ? 'reduced' : 'full';
}

// prefers-reduced-data is behind a flag in most browsers, so also read
// the Save-Data hint and slow effective connection types.
export function dataState() {
  const c = navigator.connection || {};
  const slow = /(^|-)2g$/.test(c.effectiveType || '');
  return mq('(prefers-reduced-data: reduce)') || c.saveData === true || slow
    ? 'lite' : 'full';
}

const GPU_SOFTWARE = /swiftshader|llvmpipe|software|basic render/i;
export function webglUsable() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return false;
    const x = gl.getExtension('WEBGL_debug_renderer_info');
    const name = x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : '';
    const forced = new URLSearchParams(location.search).has('gl');
    return forced || !GPU_SOFTWARE.test(name);
  } catch { return false; }
}

// Live 3D only when every signal agrees. Anything else keeps the still.
export function heroMode(state) {
  if (state.motion !== 'full' || state.data !== 'full') return 'still';
  return webglUsable() ? 'live' : 'still';
}

export function apply() {
  const root = document.documentElement;
  const state = { motion: motionState(), data: dataState() };
  root.dataset.motion = state.motion;
  root.dataset.data = state.data;
  return state;
}

// Re-run `cb(state)` when the OS preference or connection changes.
export function watch(cb) {
  const run = () => cb(apply());
  for (const q of ['(prefers-reduced-motion: reduce)',
    '(prefers-reduced-data: reduce)']) {
    matchMedia(q).addEventListener('change', run);
  }
  navigator.connection?.addEventListener?.('change', run);
  return run;
}

// Resolve after the first contentful paint settles, or after `ms`.
export function afterLcp(ms = 2500) {
  return new Promise((resolve) => {
    const go = () => setTimeout(resolve, 150);
    try {
      new PerformanceObserver(go)
        .observe({ type: 'largest-contentful-paint', buffered: true });
    } catch { /* unsupported: the timer below covers it */ }
    setTimeout(resolve, ms);
  });
}

// WebGL budget (4sh 67): never above DPR 2, and fewer device pixels per
// frame as the canvas grows past `budget` (device pixels per frame).
export function pixelRatio(rect, budget) {
  const dpr = Math.min(devicePixelRatio, 2);
  const area = Math.max(1, rect.width * rect.height);
  return Math.max(1, Math.min(dpr, Math.sqrt(budget / area)));
}

// onChange(false) while `el` is off screen or the tab is hidden; true
// when it is back. Returns a function that stops watching.
export function watchVisible(el, onChange) {
  let seen = true;
  let shown = !document.hidden;
  const emit = () => onChange(seen && shown);
  const io = new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    emit();
  });
  io.observe(el);
  const vis = () => {
    shown = !document.hidden;
    emit();
  };
  document.addEventListener('visibilitychange', vis);
  return () => {
    io.disconnect();
    document.removeEventListener('visibilitychange', vis);
  };
}
