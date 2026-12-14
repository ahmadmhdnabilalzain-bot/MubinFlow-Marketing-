// Optimised page: poster is the LCP, the scene mounts after it, fades
// in over it, pauses when hidden, and is freed on a route change.
import { detectTier } from './lib/tier.js';
import { afterLcp } from './lib/lcp.js';
import { prefetch } from './lib/preload.js';
import { hudText } from './lib/hud.js';

const q = new URLSearchParams(location.search);
const tier = detectTier();
document.body.classList.toggle('bare', q.has('bare'));
const box = document.getElementById('box');
const poster = document.getElementById('poster');
const hero = document.getElementById('hero');
const about = document.getElementById('about');
const main = document.getElementById('main');
const hud = document.getElementById('hud');
const hud2 = document.getElementById('hud2');
const span = () => Math.max(1, hero.offsetHeight - innerHeight);
const progress = () => Math.min(1, Math.max(0, scrollY / span()));
addEventListener('scroll', () => hero.style.setProperty('--p',
  progress().toFixed(3)), { passive: true });
let handle = null, mounting = false, gen = 0;

async function mount() {
  if (mounting || handle || tier.name === 'poster') return;
  mounting = true;
  const my = ++gen;
  const { mountModel } = await import('./lib/model-scene.js');
  const canvas = document.createElement('canvas');
  canvas.className = 'stage';          // fresh canvas: a lost context
  box.append(canvas);                  // cannot be reused
  const h = await mountModel(canvas, { progress,
    loadMs: +(q.get('load') || 0) });
  if (my !== gen) { h.dispose(); canvas.remove(); mounting = false; return; }
  handle = h; mounting = false;
  performance.mark('scene-ready');
  await h.renderer.compileAsync(h.scene, h.camera);  // no first-frame hitch
  requestAnimationFrame(() => {
    canvas.classList.add('on');
    poster.classList.add('off');
    performance.mark('crossfade');
    window.__ready = true;
  });
}

function unmount() {
  gen += 1;
  if (!handle) return;
  const r = handle.renderer, c = r.domElement;
  handle.dispose();
  c.remove();
  const m = r.info.memory;           // proof that the GPU side is empty
  window.__perf.lastInfo = { geo: m.geometries, tex: m.textures,
    programs: r.info.programs?.length ?? 0,
    lost: r.getContext().isContextLost() };
  handle = null;
  poster.classList.remove('off');
}

function route() {
  const home = location.hash !== '#/about';
  hero.hidden = main.hidden = !home;
  about.hidden = home;
  if (home) mount(); else unmount();
}

window.__perf = { get handle() { return handle; }, tier, unmount, mount };
addEventListener('hashchange', route);
setInterval(() => {
  const t = hudText(tier, handle);
  hud.textContent = hud2.textContent = t;
}, 500);

if (tier.name === 'poster') {
  window.__ready = true;                 // poster is the whole page
} else {
  await afterLcp();                      // three waits behind the poster
  // Low priority, issued together with the scene chunk: all three
  // downloads overlap instead of queueing behind each other.
  const low = tier.name === 'low';
  prefetch(low ? '/models/camera-opt/camera-512.glb'
    : '/models/camera-opt/camera.glb', 'fetch');
  if (!low) prefetch('/hdr/studio_small_09_1k.hdr', 'fetch');
  performance.mark('after-lcp');
  route();
}
