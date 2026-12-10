// Cut a subject out of a still or a film: the one door. A still goes
// to the CPU. A film goes to the CPU while the policy says it is quick
// enough, else to RunPod, and only if the host lets the client's film
// leave (`mayLeave`, off if unset) and passes a RunPod key it opened
// through `keys.ts`. The cut-out is a tool for the edit package, not a
// paid picture: it is not in the adapter router.
import { chooseMatte, type Policy } from "./matte-policy";
import { matteLocal, type LocalEnv } from "./matte-local";
import { matteRunpod, type RunpodDeps } from "./matte-runpod";
import type { MatteDone, MatteFail, MatteJob } from "./matte-types";

export type MatteDeps = {
  client: string; local?: LocalEnv; policy?: Policy;
  runpod?: RunpodDeps;
  mayLeave?: (client: string, provider: "runpod") => Promise<boolean>;
};

/** The longest side a film is cut at, unless the job sets one. */
export const FILM_LONG_SIDE = 1920;

/** Cuts the subject out; refuses in words, charges only on RunPod. */
export async function cutOut(d: MatteDeps, job: MatteJob):
Promise<(MatteDone | MatteFail) & { why?: string }> {
  const j: MatteJob = job.mode === "film" && !job.longSide
    ? { ...job, longSide: FILM_LONG_SIDE } : job;
  const c = chooseMatte(j, d.policy);
  if (c.where === "cpu") return { ...await matteLocal(j, d.local),
    why: c.reason };
  if (!d.runpod) return { ok: false, code: "unavailable",
    message: "this film is too long for the CPU and no RunPod "
      + "endpoint is connected", why: c.reason };
  if (!(await d.mayLeave?.(d.client, "runpod"))) return { ok: false,
    code: "refused", why: c.reason, message: "the client's film may not "
      + "leave for RunPod: the host has not allowed it" };
  return { ...await matteRunpod(d.runpod, j), why: c.reason };
}
