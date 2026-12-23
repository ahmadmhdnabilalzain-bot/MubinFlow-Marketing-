// The host's gate on a vendor's calls in flight (W-CAPACITY round 2).
// The queue holds calls a minute; the vendor's own limit on calls at
// once (Higgsfield or fal, read in the console) is held here, for the
// whole process, so every piece shares it. The figure is an operator
// value in the environment; a missing or unusable value is 10, which
// the load test found safe (docs/plan/capacity.md).
import { liveTakes, Pool, type LiveTakes, type TakeMaker }
  from "@payroll/marketing-piece-make";

export const VIDEO_INFLIGHT_ENV = "MARKETING_VIDEO_INFLIGHT";
export const VIDEO_INFLIGHT_DEFAULT = 10;
const MOST = 200;

/** The calls in flight the environment names; the default when it
 * names none, or something that is not a whole number from 1 to 200. */
export function inflightOf(env: Record<string, string | undefined> =
process.env, name = VIDEO_INFLIGHT_ENV,
fallback = VIDEO_INFLIGHT_DEFAULT): number {
  const raw = env[name];
  if (raw === undefined || !/^\d+$/.test(raw.trim())) return fallback;
  const n = Number(raw.trim());
  return n >= 1 && n <= MOST ? n : fallback;
}

const gates = new Map<number, Pool>();

/** The one gate of this process for a size: every maker that asks for
 * it gets the same, so pieces of different clients share it. */
export function videoGate(env: Record<string, string | undefined> =
process.env): Pool {
  const n = inflightOf(env);
  if (!gates.has(n)) gates.set(n, new Pool(n));
  return gates.get(n)!;
}

/** The host's take maker: media-gen's takes behind the process gate. */
export function hostTakes(o: Omit<LiveTakes, "gate">,
  env: Record<string, string | undefined> = process.env): TakeMaker {
  return liveTakes({ ...o, gate: videoGate(env) });
}
