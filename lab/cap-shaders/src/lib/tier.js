// Device tiering for shader pages. No three.js import: safe before LCP.
// poster = no GL at all (reduced motion, software GL, no WebGL2);
// low = phones and weak GPUs; high = desktop GPUs.
const SOFTWARE = /swiftshader|llvmpipe|software|basic render|softpipe/i;

function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
  } catch { return null; }
}

// scale: share of CSS pixels rendered. octaves/steps/sim: demo budgets.
const PRESETS = {
  poster: { dpr: 1, scale: 1, octaves: 0, steps: 0, sim: 0, dye: 0 },
  low: { dpr: 1.5, scale: 1, octaves: 3, steps: 28, sim: 64, dye: 256 },
  high: { dpr: 2, scale: 1, octaves: 5, steps: 56, sim: 128, dye: 768 },
};

function classify(gpu, reduce) {
  if (reduce || gpu === null || SOFTWARE.test(gpu)) return 'poster';
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (navigator.deviceMemory || 8) <= 4
    || (navigator.hardwareConcurrency || 8) <= 4;
  return coarse || weak || innerWidth < 700 ? 'low' : 'high';
}

export function detectTier() {
  const q = new URLSearchParams(location.search);
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const forced = q.get('tier');
  const gpu = gpuName();
  const name = PRESETS[forced] ? forced : classify(gpu, reduce);
  return { name, gpu, reduce, ...PRESETS[name] };
}

// Render size: CSS size x scale x capped DPR, never above a pixel budget.
export function renderSize(tier, cssW, cssH, ratio = devicePixelRatio,
  budget = 2560 * 1440) {
  const dpr = Math.max(1, Math.min(ratio, tier.dpr, 2));
  let k = dpr * tier.scale;
  k = Math.min(k, Math.sqrt(budget / (cssW * cssH)));
  return { w: Math.round(cssW * k), h: Math.round(cssH * k), k };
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
