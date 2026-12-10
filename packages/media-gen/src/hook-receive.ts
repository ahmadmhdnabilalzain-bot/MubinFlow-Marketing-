// The receiver for a signed finished-job callback. It verifies the
// raw body, drops a repeat, and hands the result to the same store
// path as polling through one `settle` function; the first of a
// callback and a poll to settle a job wins and the other is a no-op.
// Answers (from the study B1): 2xx fast once accepted or a repeat; a
// 4xx is permanent, so a bad signature or body is 401 or 400 and is
// never retried by us; a 5xx only when our own hand-off failed, so
// the sender retries (it retries for up to two hours). Nothing
// arrives once the provider's data is deleted: polling stays the
// fallback and is not removed by this file.
import { parseHook, type Finished } from "./hook-parse";
import { verifyHook, type HookHeaders } from "./hook-verify";

export type Settled = { jobId: string; via: "hook" | "poll" };

/** The one place a finished job is recorded, shared with polling. */
export type Settle = (f: Finished) => Promise<void>;

export type HookStore = {
  /** True the first time a key is seen; false after. */
  claim(key: string): Promise<boolean>;
  /** Frees a key, when the hand-off failed and a retry should work. */
  release(key: string): Promise<void>;
};

export type HookReply = { status: 200 | 400 | 401 | 500; body: string };

export type HookConfig = {
  secret: string;
  store: HookStore;
  settle: Settle;
  now: () => number;
  /** Job ids this account has in flight; others are ignored. */
  known?: (requestId: string) => Promise<boolean> | boolean;
};

/** An in-memory store of claimed keys, for one process. */
export function memoryHookStore(): HookStore {
  const seen = new Set<string>();
  return {
    claim: async (k) => !seen.has(k) && (seen.add(k), true),
    release: async (k) => { seen.delete(k); },
  };
}

/** Handles one delivery. Never throws. */
export async function receiveHook(cfg: HookConfig, headers: HookHeaders,
  rawBody: string): Promise<HookReply> {
  const v = verifyHook(cfg.secret, headers, rawBody,
    Math.floor(cfg.now() / 1000));
  if (!v.ok) return { status: 401, body: `refused: ${v.reason}` };
  const f = parseHook(rawBody);
  if (!f) return { status: 400, body: "refused: not a finished job" };
  if (cfg.known && !(await cfg.known(f.requestId))) {
    return { status: 200, body: "ignored: not a job of ours" };
  }
  const key = `${v.id}`;
  if (!(await cfg.store.claim(key))) {
    return { status: 200, body: "repeat" };
  }
  try { await cfg.settle(f); } catch {
    await cfg.store.release(key);
    return { status: 500, body: "hand-off failed; send again" };
  }
  return { status: 200, body: "accepted" };
}

/** Wraps a settle so a job is settled once, whichever of the callback
 * and the poll comes first. */
export function settleOnce(inner: Settle): Settle {
  const done = new Set<string>();
  return async (f) => {
    if (done.has(f.requestId)) return;
    done.add(f.requestId);
    try { await inner(f); } catch (e) {
      done.delete(f.requestId);
      throw e;
    }
  };
}
