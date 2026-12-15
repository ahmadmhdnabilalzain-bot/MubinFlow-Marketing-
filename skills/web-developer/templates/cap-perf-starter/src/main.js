// Entry file: no three.js import here, so the poster paints first.
import { detectTier } from './tier.js';
import { afterLcp } from './lib/lcp.js';
import { prefetch } from './lib/preload.js';
import { ENV } from './assets.js';

const tier = detectTier();
const hero = document.getElementById('hero');
const box = document.getElementById('box');
const poster = document.getElementById('poster');
const progress = () => Math.min(1, Math.max(0,
  scrollY / Math.max(1, hero.offsetHeight - innerHeight)));
addEventListener('scroll', () => hero.style.setProperty('--p',
  progress().toFixed(3)), { passive: true });

let live = null;
async function mount() {
  const { mountScene } = await import('./scene.js');
  const canvas = document.createElement('canvas');
  canvas.className = 'stage';       // fresh canvas per mount
  box.append(canvas);
  live = await mountScene(canvas, tier, progress);
  await live.renderer.compileAsync(live.scene, live.camera);
  requestAnimationFrame(() => {
    canvas.classList.add('on');
    poster.classList.add('off');
    performance.mark('scene-ready');   // first live frame: lab probes
    window.__ready = true;
    // Two painted frames at the soft start ratio, then full sharpness.
    requestAnimationFrame(() => requestAnimationFrame(live.ramp));
  });
}

// Call from your router when the hero page is left.
export function unmount() {
  if (!live) return;
  const c = live.renderer.domElement;
  live.dispose();
  c.remove();
  poster.classList.remove('off');
  live = null;
}

if (tier.name !== 'poster') {
  await afterLcp();
  prefetch(ENV, 'fetch');           // downloads while the scene chunk parses
  mount();
}
