// The call context a routed tool hands an adapter function: the same
// one `index.ts` builds for a sheet, from the host's options.
import { paidJobsDir } from "../../../tools/lib/paid-jobs.mjs";
import { fetchHttp, withTimeout } from "./http";
import type { CallContext, GeneratingMediaOptions } from "./types";

const sleepReal = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));

/** The context for one call, with the key already opened. */
export function callContext(o: GeneratingMediaOptions, client: string,
  key: string, planId?: string): CallContext {
  const timeoutMs = o.timeoutMs ?? 600_000;
  return { client, key, timeoutMs, ...(planId ? { planId } : {}),
    http: withTimeout(o.http ?? fetchHttp, timeoutMs),
    filmDelivery: o.filmDelivery ?? "inline", sleep: o.sleep ?? sleepReal,
    ...(o.jobs || !o.http ? { jobs: o.jobs ?? paidJobsDir() } : {}),
    ceilings: o.ceilings ?? {}, references: [],
    ...(o.keepSeconds === undefined ? {} : { keepSeconds: o.keepSeconds }) };
}
