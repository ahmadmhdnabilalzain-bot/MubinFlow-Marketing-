import { detectTier } from '../lib/tier.js';
import { note } from '../lib/run.js';

// ?bare=1 hides the poster and copy: the poster tool captures the canvas.
const q = new URLSearchParams(location.search);
if (q.has('bare')) {
  document.querySelector('.poster').remove();
  document.querySelector('.copy').remove();
  document.querySelector('.hud').remove();
}
const tier = detectTier();
if (tier.name === 'poster') {
  const why = tier.reduce ? 'reduced motion'
    : tier.gpu ? 'software GL' : 'no WebGL';
  note(`poster served: ${why} (${tier.gpu || 'none'})`);
  window.__ready = true;
} else {
  const { mountHero, afterLcp } = await import('../lib/hero-scene.js');
  await afterLcp(); // the poster is the LCP element; three loads after it
  const canvas = document.getElementById('c');
  await mountHero(canvas, () => note(`live scene | tier ${tier.name}`));
  canvas.classList.add('on');
}
