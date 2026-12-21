// nav-fx: a dock that swells under the pointer, rows that flow, or a
// gooey menu. The mount is the nav; its links stay real links.
import { mountDock, mountFlowing, mountGooey } from '@rt/fx/nav-fx';
import type { Adapter } from '../core';

export const navFx: Adapter = (host, p, env) => {
  const h = p.mode === 'dock' ? mountDock(host, env,
    { max: p.max, radius: p.radius })
    : p.mode === 'flowing' ? mountFlowing(host, env, { repeat: p.repeat })
      : mountGooey(host, env, { blur: p.blur });
  return { dispose: h.dispose };
};
