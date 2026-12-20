// Device tiers. Cheap: no three.js import, safe before LCP. Counts are
// textures: size x size particles, so 256 -> 65,536 and 128 -> 16,384.
const SOFTWARE = /swiftshader|llvmpipe|software|basic render|softpipe/i;

export function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    return ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'unknown';
  } catch { return null; }
}

const PRESETS = {
  // No GL (or software GL): a poster image instead of the scene.
  poster: { size: 0, dpr: 1, pixels: 0, half: false },
  // Phones and weak laptops: 16k points, half-float state, DPR 1.25.
  low: { size: 128, dpr: 1.25, pixels: 1.2e6, half: true },
  // Desktop GPUs: 65k points, full-float state, DPR 1.5.
  high: { size: 256, dpr: 1.5, pixels: 2560 * 1440, half: false },
};

function classify(gpu) {
  if (gpu === null || SOFTWARE.test(gpu)) return 'poster';
  const coarse = matchMedia('(pointer: coarse)').matches;
  const weak = (navigator.deviceMemory || 8) <= 4
    || (navigator.hardwareConcurrency || 8) <= 4;
  return coarse || weak || innerWidth < 700 ? 'low' : 'high';
}

// ?tier= forces a tier (tests); ?n= forces the texture side.
export function detectTier() {
  const q = new URLSearchParams(location.search);
  if (q.has('debug')) document.documentElement.dataset.debug = '';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gpu = gpuName();
  const forced = PRESETS[q.get('tier')] ? q.get('tier') : null;
  const name = forced || classify(gpu);
  const t = { ...PRESETS[name], name, gpu, reduce, forced: !!forced };
  if (q.get('n')) t.size = +q.get('n');
  return t;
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

