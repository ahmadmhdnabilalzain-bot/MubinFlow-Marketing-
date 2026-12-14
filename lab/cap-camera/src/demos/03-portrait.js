// Demo 3: the same path, always portrait-framed with the void rule.
import { detectTier } from '../lib/tier.js';
import { showStills } from '../rig/scroll.js';

if (detectTier().name === 'poster') {
  showStills();
} else {
  const { mountPath } = await import('../rig/path.js');
  await mountPath({ framed: true });
}
