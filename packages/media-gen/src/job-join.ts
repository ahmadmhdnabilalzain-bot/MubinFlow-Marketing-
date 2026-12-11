// The joins a queued film makes with the fault and callback parts: the
// paid submit goes through `callOnce`, the status reads through
// `guardedRead`, and a finished job is settled once, whether the
// verified callback or the poll saw it first. No call is made here.
import { Breakers } from "./fault-breaker";
import { guardedRead } from "./fault-guard";
import { callOnce, DEFAULT_RETRY, type RetryOptions } from "./fault-retry";
import type { Fault } from "./fault-types";
import type { Finished } from "./hook-parse";
import {
  receiveHook, settleOnce, type HookConfig, type HookStore, type Settle,
} from "./hook-receive";
import type {
  CallContext, Http, HttpRequest, HttpResponse, ProviderId,
} from "./types";

/** What a queued film is given to join the parts in. All optional:
 * without it a run still takes the guarded path with fresh defaults. */
export type QueueJoin = {
  breakers?: Breakers; retry?: Partial<RetryOptions>;
  /** Where a finished job is recorded; the same for hook and poll. */
  settle?: Settle;
  /** True once the callback has settled this job: the poll then
   * skips its status reads and fetches the file. */
  settled?: (id: string) => boolean;
  /** Reads the clock, for the breaker and the back-off. */
  now?: () => number;
};

/** A guard shared by a host across runs: breakers and one settle. */
export type JobGuard = {
  join: QueueJoin; settled(id: string): boolean;
  hook(cfg: Omit<HookConfig, "settle"> & { store: HookStore }):
  HookConfig;
  receive: typeof receiveHook;
};

/** Makes the guard: one `settleOnce` shared by the callback and the
 * poll, and one set of breakers. */
export function jobGuard(inner: Settle, now: () => number = Date.now,
  breakers?: Breakers): JobGuard {
  const done = new Set<string>();
  const settle = settleOnce(async (f) => {
    await inner(f);
    done.add(f.requestId);
  });
  const b = breakers ?? new Breakers({ threshold: 3, coolDownMs: 30_000,
    now });
  const settled = (id: string) => done.has(id);
  return { join: { breakers: b, settle, settled, now }, settled,
    receive: receiveHook,
  hook: (cfg) => ({ ...cfg, settle }) };
}

/** The paid submit: made once, never repeated. A fault gives its
 * words, and says when the charge is not known. */
export async function submitOnce(c: CallContext, r: HttpRequest,
  j: QueueJoin | undefined): Promise<
  { ok: true; response: HttpResponse } | { ok: false; fault: Fault }> {
  const o = await callOnce(c.http, r, j?.now);
  return o.ok ? { ok: true, response: o.response }
    : { ok: false, fault: o.fault };
}

/** A status read, through the breaker and the back-off. */
export async function readStatus(c: CallContext, provider: string,
  r: HttpRequest, j: QueueJoin | undefined) {
  const now = j?.now ?? Date.now;
  const http: Http = c.http;
  const b = j?.breakers ?? new Breakers({ threshold: 3,
    coolDownMs: 30_000, now });
  return guardedRead(b, provider as ProviderId, http, r,
    { ...DEFAULT_RETRY, sleep: c.sleep, now, ...j?.retry });
}

/** Settles a finished job once; a no-op when none is wired. */
export async function settleJob(j: QueueJoin | undefined,
  f: Finished): Promise<void> {
  if (j?.settle) await j.settle(f);
}
