// Classify the device without importing three. Software GL, no WebGL or
// reduced motion get the poster only. ?tier=poster|low|high forces one.
const SOFT = /swiftshader|llvmpipe|software|basic render|softpipe/i;
const PRESETS = {
  poster: { dpr: 1, pixels: 0 },
  low: { dpr: 1.25, pixels: 1.2e6 },
  high: { dpr: 2, pixels: 2560 * 1440 },
};

function gpuName() {
  try {
    const gl = document.createElement('canvas').getContext('webgl2');
    if (!gl) return null;
    const x = gl.getExtension('WEBGL_debug_renderer_info');
    return x ? gl.getParameter(x.UNMASKED_RENDERER_WEBGL) : 'unknown';
  } catch { return null; }
}

export function detectTier() {
  const forced = new URLSearchParams(location.search).get('tier');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const gpu = gpuName();
  const weak = (navigator.deviceMemory || 8) <= 4
    || (navigator.hardwareConcurrency || 8) <= 4
    || matchMedia('(pointer: coarse)').matches || innerWidth < 700;
  const auto = reduce || gpu === null || SOFT.test(gpu) ? 'poster'
    : weak ? 'low' : 'high';
  const name = PRESETS[forced] ? forced : auto;
  return { name, gpu, ...PRESETS[name] };
}

export const fitDpr = (tier, w, h) => Math.max(1, Math.min(devicePixelRatio,
  tier.dpr, Math.sqrt(tier.pixels / Math.max(1, w * h))));
