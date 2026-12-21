// text-glyph: the mount's own words split or drawn on as an outline.
import { mountTextGlyph } from '@rt/fx/text-glyph';
import type { Adapter } from '../core';

export const textGlyph: Adapter = (host, p, env) => {
  const h = mountTextGlyph(host, { mode: p.mode, seconds: p.seconds,
    shift: p.shift }, env);
  return { dispose: h.dispose };
};
