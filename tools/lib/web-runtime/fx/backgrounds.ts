// bg-liquid and bg-retro: a drawn background behind the mount's words.
import { mountBgLiquid } from '@rt/fx/bg-liquid';
import { mountBgRetro } from '@rt/fx/bg-retro';
import type { Adapter } from '../core';

const behind = (cv: HTMLCanvasElement) => Object.assign(cv.style,
  { zIndex: '-1', pointerEvents: 'none' });

export const bgLiquid: Adapter = (host, p, env) => {
  const h = mountBgLiquid(host, env, { kind: p.kind, seed: p.seed });
  behind(h.canvas);
  return { dispose: h.stop };
};

export const bgRetro: Adapter = (host, p, env) => {
  const h = mountBgRetro(host, env, { kind: p.kind,
    intensity: p.intensity, cell: p.cell });
  if (!h) return; // no WebGL2 or a data saver: the CSS gradient stays
  behind(h.canvas);
  return { dispose: h.dispose };
};
