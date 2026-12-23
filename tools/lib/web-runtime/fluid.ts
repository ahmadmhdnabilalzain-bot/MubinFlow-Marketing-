// fluid-ink: the block draws its own canvas in the host.
import { mountFluid } from "@rt/web-b/fluid";
import type { Adapter } from "./core";

export const fluidInk: Adapter = (host, p, env) => {
  const h = mountFluid(host, env, { sim: p.sim, dye: p.dye, ink: p.ink,
    base: p.base, force: p.force });
  return { dispose: h.stop };
};
