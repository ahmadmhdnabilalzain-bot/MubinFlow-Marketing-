// micro-tactile: a press-and-hold button or a slide-to-confirm track.
// The label is the mount's own text; confirming goes to `href` (a page
// of the same order) when one is given.
import { mountHold, mountSlide } from '@rt/fx/micro-tactile';
import type { Adapter } from '../core';
import { takeover } from './util';

export const microTactile: Adapter = (host, p, env) =>
  takeover(host, (label) => {
    const o = { label, lang: p.lang, reduced: env.reducedMotion,
      onConfirm: () => { if (p.href) location.href = p.href; } };
    const c = p.mode === 'slide' ? mountSlide(host, o)
      : mountHold(host, { ...o, ms: p.ms });
    return { dispose: () => c.destroy() };
  });
