// Demo 2: product reveal that settles on the real screen face.
import { detectTier } from '../lib/tier.js';
import { showStills } from '../rig/scroll.js';
import { initChrome } from '../rig/chrome.js';

initChrome({ mega: 'MARBLE', page: '02-reveal' });

if (detectTier().name === 'poster') {
  showStills();
} else {
  const { mountReveal } = await import('../rig/reveal.js');
  await mountReveal();
}
