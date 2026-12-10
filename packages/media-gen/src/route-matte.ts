// The cut-out through the router's own checks. A still, and a film the
// CPU does inside its budget, cost nothing and need no key. A film for
// RunPod is estimated first from the host's measured seconds per frame
// (`runpodMatteSecondsPerFrame`), held to the caller's cap, and only
// sent if the RunPod price table is in date, the client's setting lets
// the film leave and the RunPod key opens through Secrets. Without the
// measured rate no RunPod film is estimated or started.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import { cutOut } from "./matte";
import { chooseMatte, type Policy } from "./matte-policy";
import type { LocalEnv } from "./matte-local";
import { RUNPOD_PRICES } from "./matte-prices";
import { estimateRunpod, type Transfer } from "./matte-runpod";
import type { MatteJob } from "./matte-types";
import { callContext } from "./route-context";
import { routeGuard, withinCap } from "./route-guard";
import type { GeneratingMediaOptions } from "./types";

export type MatteRoute = { endpointId?: string; transfer?: Transfer;
  local?: LocalEnv; policy?: Policy };

/** Plans and runs a cut-out; the plan says where and what it costs. */
export function matteTools(o: GeneratingMediaOptions, m: MatteRoute = {}) {
  const per = o.ceilings?.runpodMatteSecondsPerFrame;
  const plan = (job: MatteJob) => {
    const frames = job.mode === "film" ? job.frames : 1;
    if (job.mode === "film" && !(Number.isInteger(frames) && frames > 0)) {
      return marketingRefuse("invalid-input" as const,
        "a film's frames are a whole number above 0");
    }
    const c = chooseMatte(job, m.policy);
    if (c.where === "cpu") return marketingOk({ where: "cpu" as const,
      estimate: 0, reason: c.reason });
    const e = estimateRunpod(frames, per);
    if (!e.ok) return marketingRefuse("invalid-input" as const, e.message);
    return marketingOk({ where: "runpod" as const, estimate: e.estimate,
      reason: c.reason });
  };
  return {
    plan,
    async cut(client: string, job: MatteJob, maxCost?: number) {
      const p = plan(job);
      if (!p.ok) return p;
      let key = "";
      if (p.where === "runpod") {
        const over = withinCap(p.estimate, maxCost);
        if (over) return over;
        const g = await routeGuard(o, client, "runpod", RUNPOD_PRICES);
        if (!g.ok) return g;
        key = g.key;
      }
      const r = await cutOut({ client, ...(m.local ? { local: m.local }
        : {}), ...(m.policy ? { policy: m.policy } : {}),
      ...(p.where === "runpod" && m.endpointId && m.transfer ? { runpod: {
        ...callContext(o, client, key), key, endpointId: m.endpointId,
        transfer: m.transfer, ...(per === undefined ? {}
          : { secondsPerFrame: per }) } } : {}),
      mayLeave: async (c, pr) => o.mayLeave?.(c, pr) ?? false }, job);
      return r.ok ? marketingOk({ ...r, estimate: p.estimate })
        : { ...r };
    },
  };
}
