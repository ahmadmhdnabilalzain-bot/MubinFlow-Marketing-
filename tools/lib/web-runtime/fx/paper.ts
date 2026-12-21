// paper-fx: a card that flips between two faces, or a stub that tears
// off. The flip needs data-face="front" and data-face="back" children.
import { mountFlip, mountTear } from '@rt/fx/paper-fx';
import type { Adapter } from '../core';

export const paperFx: Adapter = (host, p, env) => {
  const h = p.mode === 'flip' ? mountFlip(host, env,
    { ms: p.ms, perspective: p.perspective })
    : mountTear(host, env, { perforation: p.perforation, seed: p.seed });
  return { dispose: h.dispose };
};
