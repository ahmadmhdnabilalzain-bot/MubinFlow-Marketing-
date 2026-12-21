// path-scrub: a line drawn down the page through the mount's own
// children as the visitor scrolls. The line is built at run time from
// where each child sits; no one draws a shape.
import { mountPathScrub } from '@rt/fx/path-scrub';
import type { Adapter } from '../core';

export const pathScrub: Adapter = (host, p, env) => {
  const b = mountPathScrub(host, env, { colour: p.colour,
    weight: p.weight });
  return { dispose: b.dispose };
};
