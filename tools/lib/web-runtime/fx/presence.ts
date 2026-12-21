// live-cursors: the other visitors of this page show as rings in the
// mount. The block stays off unless the order set `on`; the relay is a
// path of the page's own site, so the page's policy needs no new host.
import { mountLiveCursors } from '@rt/fx/live-cursors';
import type { Adapter } from '../core';

export const liveCursors: Adapter = (host, p, env) => {
  if (p["on"] !== true) throw new Error("live cursors are off");
  const h = mountLiveCursors(host, env, { relay: String(p["relay"]),
    max: p["max"] });
  if (!h) throw new Error("live cursors stay off for this visitor");
  return { dispose: () => h.dispose() };
};
