// globe: the UAE globe (or its flat map) behind the mount's caption.
import { mountGlobe } from '@rt/fx/globe';
import type { Adapter } from '../core';
import { backdrop } from './util';

export const globe: Adapter = (host, p, env) => {
  const g = mountGlobe(backdrop(host), env, { lang: p.lang,
    labels: p.labels, zoom: p.zoom, tilt: p.tilt, sway: p.sway,
    period: p.period });
  return { dispose: g.dispose };
};
