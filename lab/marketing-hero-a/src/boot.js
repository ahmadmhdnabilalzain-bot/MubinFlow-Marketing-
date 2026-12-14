// First script on the page. Text is already painted; this decides whether
// to load the scene, and only after the page has settled.
const q = new URLSearchParams(location.search);
const body = document.body;
const cfg = JSON.parse(document.getElementById('main').dataset.cfg);

function weakDevice() {
  if (q.get('gpu') === 'force') return false;
  if (q.get('gpu') === 'off') return true;
  const c = document.createElement('canvas');
  const gl = c.getContext('webgl2') || c.getContext('webgl');
  if (!gl) return true;
  const ext = gl.getExtension('WEBGL_debug_renderer_info');
  const name = ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : '';
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (/swiftshader|llvmpipe|software|basic render/i.test(name)) return true;
  const mem = navigator.deviceMemory || 4;
  return mem <= 2 || (navigator.hardwareConcurrency || 4) <= 2;
}

function pickTier() {
  const t = q.get('tier');
  if (t) return t;
  const phone = matchMedia('(pointer: coarse)').matches || innerWidth < 760;
  if (phone) return 'low';
  return (navigator.hardwareConcurrency || 4) >= 8 ? 'high' : 'mid';
}

function goStatic() {
  body.classList.add('is-static');
  body.classList.remove('is-live');
}

async function run() {
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || weakDevice()) { goStatic(); return; }
  try {
    const { start } = await import('./scene/index.js');
    const api = await start({
      cfg, tier: pickTier(), force: q.get('gpu') === 'force',
      canvas: document.getElementById('gl'),
      track: document.getElementById('main'),
      onWeak: goStatic });
    window.__hero = api;
    body.classList.add('is-live');
  } catch (err) {
    console.warn('scene off:', err);
    goStatic();
  }
}

const later = () => ('requestIdleCallback' in window
  ? requestIdleCallback(run, { timeout: 2500 }) : setTimeout(run, 300));
if (document.readyState === 'complete') later();
else addEventListener('load', later, { once: true });
