// Demo 2: product reveal that settles on the real screen face.
import { detectTier } from '../lib/tier.js';
import { showStills } from '../rig/scroll.js';

if (detectTier().name === 'poster') {
  showStills();
} else {
  const { mountReveal } = await import('../rig/reveal.js');
  await mountReveal();
}
