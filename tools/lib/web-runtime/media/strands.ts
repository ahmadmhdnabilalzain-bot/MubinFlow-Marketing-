// strands-hair: simulated strands drawn on a canvas in the host. It
// needs no file; a visitor with no WebGL, a data saver or reduced
// motion keeps the block's own fallback.
import { mountStrands } from "@rt/web-b/strands";
import type { Adapter } from "../core";

export const strands: Adapter = (host, p, env) => {
  const h = mountStrands(host, env, { count: p["count"],
    points: p["points"], length: p["length"], width: p["width"],
    root: p["root"], tip: p["tip"], seed: p["seed"] });
  if (!h) throw new Error("no plan for this visitor: the still stays");
  return { dispose: h.dispose };
};
