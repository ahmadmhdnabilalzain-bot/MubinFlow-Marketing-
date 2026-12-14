import './main.css';
import { state } from './state.js';

const root = document.documentElement;
const rm = root.classList.contains('rm');
const q = new URLSearchParams(location.search).get('scene');
const canvas = document.getElementById('scene');
const frame = document.querySelector('.frame');

function onPointer(e) {
  const r = frame.getBoundingClientRect();
  state.ptr.x = ((e.clientX - r.left) / r.width) * 2 - 1;
  state.ptr.y = -(((e.clientY - r.top) / r.height) * 2 - 1);
  state.ptr.on = true;
}

// Cheap capability gate: no three.js bytes unless this passes.
function openContext() {
  const c = navigator.connection;
  if (rm || q === 'off' || (c && c.saveData)) return null;
  if (navigator.deviceMemory && navigator.deviceMemory < 1) return null;
  let gl = null;
  try {
    gl = canvas.getContext('webgl2', {
      alpha: false, antialias: false, depth: false, stencil: false,
      powerPreference: 'high-performance',
    });
  } catch (e) { gl = null; }
  if (!gl) return null;
  const x = gl.getExtension('WEBGL_debug_renderer_info');
  const name = x ? String(gl.getParameter(x.UNMASKED_RENDERER_WEBGL)) : '';
  const soft = /swiftshader|llvmpipe|software|basic render/i.test(name);
  if (soft && q !== 'force') return null;
  return gl;
}

async function boot() {
  const dir = root.dir === 'rtl' ? -1 : 1;
  const gl = openContext();
  if (!rm) import('./scroll.js').then((m) => m.initScroll(frame));
  if (!gl) return;
  const m = await import('./scene.js');
  const scene = m.createScene(canvas, gl, {
    dir,
    onFail: () => root.classList.remove('live'),
  });
  root.classList.add('live');
  state.live = !!scene;
}

const later = window.requestIdleCallback
  || ((f) => setTimeout(f, 200));
const go = () => later(() => boot(), { timeout: 1500 });
if (document.readyState === 'complete') go();
else addEventListener('load', go, { once: true });
if (!rm) frame.addEventListener('pointermove', onPointer, { passive: true });
frame.addEventListener('pointerleave', () => { state.ptr.on = false; });
canvas.addEventListener('pointerdown', () => { state.pulse = 1; });
document.querySelectorAll('.btn-primary').forEach((b) => {
  b.addEventListener('pointerenter', () => { state.pulse = 0.85; });
});
