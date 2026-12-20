// GPU and device tiering. Cheap: no three.js import, safe before LCP.
// Pixel limit and DPR cap follow what lusion.co ships: DPR=min(1.5,dpr)
// and a 2560x1440 pixel budget (read from its bundle).
const SOFTWARE = /swiftshader|llvmpipe|software|basic render|softpipe/i;

export function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
  } catch { return null; }
}

function classify(gpu, reduce) {
  if (reduce || gpu === null || SOFTWARE.test(gpu)) return 'poster';
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (navigator.deviceMemory || 8) <= 4
    || (navigator.hardwareConcurrency || 8) <= 4;
  return coarse || weak || innerWidth < 700 ? 'low' : 'high';
}

const PRESETS = {
  poster: { dpr: 1, pixels: 0, msaa: 0, shadow: 0, post: [] },
  low: { dpr: 1.25, pixels: 1.2e6, msaa: 0, shadow: 256,
    post: ['vignette', 'noise'] },
  high: { dpr: 2, pixels: 2560 * 1440, msaa: 4, shadow: 1024,
    post: ['bloom', 'dof', 'vignette', 'noise'] },
};

export function detectTier() {
  const forced = new URLSearchParams(location.search).get('tier');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gpu = gpuName();
  const name = PRESETS[forced] ? forced : classify(gpu, reduce);
  return { name, gpu, reduce, forced: !!PRESETS[forced], ...PRESETS[name] };
}

// DPR cap: device ratio, tier cap, and a total pixel budget.
export function pickDpr(tier, w, h) {
  const byBudget = Math.sqrt(tier.pixels / Math.max(1, w * h));
  const capped = Math.min(devicePixelRatio, tier.dpr, 2);
  return Math.max(1, Math.min(capped, byBudget));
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

