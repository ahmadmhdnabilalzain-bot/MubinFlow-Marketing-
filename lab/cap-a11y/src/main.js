import './base.css';
import './layout.css';
import './motion.css';
import './forced.css';
import { apply, watch, heroMode, afterLcp } from './lib/prefs.js';
import { initTheme, initMotion, initMenu } from './lib/controls.js';
import { initReveal, liteSizes } from './lib/reveal.js';
import { initForm } from './lib/form.js';

let hero = null; // handle returned by the live scene
let loading = false;

// Load three.js only when the signals allow it, and only after LCP.
async function syncHero(state) {
  const stage = document.getElementById('stage');
  const want = heroMode(state) === 'live';
  if (!want && hero) { hero.stop(); hero = null; }
  if (!want || hero || loading) return;
  loading = true;
  await afterLcp();
  try {
    const { mountLive } = await import('./lib/hero-live.js');
    if (heroMode(apply()) === 'live') {
      hero = mountLive(document.getElementById('hero-canvas'), stage);
    }
  } catch (err) {
    console.warn('3D hero unavailable, keeping the still:', err.message);
  }
  loading = false;
}

function onState(state) {
  liteSizes(state.data === 'lite');
  initReveal();
  syncHero(state);
}

const state = apply();
initTheme();
initMenu();
initForm();
const repaint = initMotion(onState);
watch((s) => { repaint(); onState(s); });
onState(state);
