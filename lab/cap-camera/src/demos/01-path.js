// Demo 1: four chapters, scroll-scrubbed Theatre.js path.
import { detectTier } from '../lib/tier.js';
import { showStills } from '../rig/scroll.js';

if (detectTier().name === 'poster') {
  showStills();
} else {
  const { mountPath } = await import('../rig/path.js');
  await mountPath();
}
