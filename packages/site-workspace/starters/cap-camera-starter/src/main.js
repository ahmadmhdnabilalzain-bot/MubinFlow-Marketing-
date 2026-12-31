// Entry: chrome first (HTML is never blocked), then the scene.
// Reduced motion pins chapter 1; no WebGL or software GL shows the
// copy as plain full-screen sections (replace with rendered stills).
import { detectTier } from './lib/tier.js';
import { initChrome } from './rig/chrome.js';
import { showStills } from './rig/scroll.js';

initChrome({ mega: 'OBJECTS', page: '' });
const tier = detectTier();
if (tier.name === 'poster' && !tier.reduce) {
  showStills();
} else {
  if (tier.reduce) {
    history.replaceState(null, '', '?still=0');
    document.body.dataset.mode = 'static';
  }
  const { mountPath } = await import('./rig/path.js');
  await mountPath();
}
