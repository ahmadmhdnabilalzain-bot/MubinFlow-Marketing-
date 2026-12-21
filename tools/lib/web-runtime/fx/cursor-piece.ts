// cursor-piece: one cursor of the library drawn over the mount. A touch
// screen, reduced motion and a low-power hint mount nothing (the native
// pointer stays); a beige default colour is swapped for a light grey.
import { marketingCursorById } from '@src/cursor-library/src/cursors';
import { marketingCursorDefaults, marketingCursorSchemaFor }
  from '@src/cursor-library/src/schema';
import { marketingMountCursorDef } from '@src/cursor-library/src/runtime';
import { isBeige } from '@rt/fx/paper-fx/flap';
import type { Adapter } from '../core';

const GREY = '#f4f6f8';

export const cursorPiece: Adapter = (host, p, env) => {
  const def = marketingCursorById(String(p.cursor));
  const base: Record<string, unknown> = marketingCursorDefaults(
    marketingCursorSchemaFor(def));
  for (const [k, v] of Object.entries(base)) {
    if (typeof v === 'string' && isBeige(v)) base[k] = GREY;
  }
  const m = marketingMountCursorDef(host, def, {
    settings: { ...base, ...(p.tune ?? {}) },
    hints: { reducedMotion: env.reducedMotion },
  });
  return { dispose: () => m.stop() };
};
