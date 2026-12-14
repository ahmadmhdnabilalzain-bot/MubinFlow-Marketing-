// Demo 1: four chapters, scroll-scrubbed Theatre.js path.
import { detectTier } from '../lib/tier.js';
import { showStills } from '../rig/scroll.js';
import { initChrome } from '../rig/chrome.js';

initChrome({ mega: 'OBJECTS', page: '01-path' });

if (detectTier().name === 'poster') {
  showStills();
} else {
  const { mountPath } = await import('../rig/path.js');
  await mountPath();
}
