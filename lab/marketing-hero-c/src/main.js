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

// Smooth scroll and story logic load on first intent, or after 6 s.
function onIntent(fn) {
  let done = false;
  const run = () => {
    if (done) return; done = true;
    ['scroll', 'wheel', 'touchstart', 'keydown', 'pointermove']
      .forEach((e) => removeEventListener(e, run));
    fn();
  };
  ['scroll', 'wheel', 'touchstart', 'keydown', 'pointermove']
    .forEach((e) => addEventListener(e, run, { passive: true }));
  setTimeout(run, 6000);
}

function cardLabels() {
  try { return JSON.parse(document.body.dataset.cards); } catch (e) {
    return ['', '', '', '', '', '', ''];
  }
}

function approve() {
  const box = document.getElementById('approve');
  if (!box || state.approved) return;
  state.approved = true; state.flare = 1; state.snap = 1;
  state.pulse = 1; box.classList.add('is-done');
  box.querySelector('.ap-done').hidden = false;
}

function wireApprove() {
  const box = document.getElementById('approve');
  if (!box) return;
  document.getElementById('btn-approve').addEventListener('click', approve);
  document.getElementById('btn-revise').addEventListener('click', () => {
    state.kick = 1; state.pulse = 0.6;
  });
  // The gate itself is a control: click it to approve (Decide beat),
  // or to jump to the Decide beat from anywhere else.
  canvas.addEventListener('click', (e) => {
    const r = canvas.getBoundingClientRect();
    const g = root.dir === 'rtl' ? 0.34 : 0.66;
    const near = r.width < r.height
      || Math.abs((e.clientX - r.left) / r.width - g) < 0.1;
    if (!near || !state.live) return;
    if (state.beat === 4) { approve(); return; }
    const st = document.querySelector('.stage');
    const top = st.offsetTop + (st.offsetHeight - innerHeight) * 0.7;
    scrollTo({ top, behavior: 'smooth' });
  });
}
wireApprove();

async function boot() {
  const dir = root.dir === 'rtl' ? -1 : 1;
  const gl = openContext();
  if (!rm) onIntent(() => import('./scroll.js')
    .then((m) => m.initScroll(frame)));
  if (!gl) return;
  const m = await import('./scene.js');
  const scene = m.createScene(canvas, gl, {
    dir, keep: q === 'force', labels: cardLabels(),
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
setInterval(() => canvas.classList.toggle('hit', state.live), 500);
document.querySelectorAll('.btn-primary').forEach((b) => {
  b.addEventListener('pointerenter', () => { state.pulse = 0.85; });
});

// Roster rows rise in once, when the section comes into view.
const rosterEl = document.getElementById('team');
if (rosterEl && 'IntersectionObserver' in window) {
  new IntersectionObserver((es, ob) => {
    if (es[0].isIntersecting) { rosterEl.classList.add('in'); ob.disconnect(); }
  }, { threshold: 0.15 }).observe(rosterEl);
} else if (rosterEl) rosterEl.classList.add('in');
