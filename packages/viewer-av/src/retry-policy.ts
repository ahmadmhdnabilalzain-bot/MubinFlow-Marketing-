// Retry with back-off around the HTTP seam. Pages read on 2026-12-10:
//   https://ai.google.dev/gemini-api/docs/rate-limits
//   https://ai.google.dev/gemini-api/docs/troubleshooting
// Said there: a limit hit gives `429 RESOURCE_EXHAUSTED`; wait and
// retry after a short period; use exponential back-off. Server
// errors (5xx) are the provider's side and may pass. Not found on the
// pages: a Retry-After header, so one is honoured only if it comes.
// Other 4xx errors mean the request is wrong: never retried.
// The flex tier of the provider is not used here.
import type { Http, HttpReply, HttpRequest } from "./http";

export type RetryPolicy = { attempts: number; baseMs: number;
  capMs: number };
export const DEFAULT_RETRY: RetryPolicy = { attempts: 4, baseMs: 1000,
  capMs: 30_000 };

/** Whether a reply is worth another try. */
export function retryable(status: number): boolean {
  return status === 429 || (status >= 500 && status <= 599);
}

/** The wait before try `n` (1 is after the first failure): the base
 * doubled each time, with up to a quarter more as jitter, capped; a
 * Retry-After in whole seconds wins when it is longer. */
export function waitMs(n: number, p: RetryPolicy, retryAfter?: string,
  random: () => number = Math.random): number {
  const own = Math.min(p.capMs, p.baseMs * 2 ** (n - 1));
  const jit = Math.floor(own * 0.25 * random());
  const secs = retryAfter && /^\d+$/.test(retryAfter.trim())
    ? Number(retryAfter) * 1000 : 0;
  return Math.min(p.capMs, Math.max(own + jit, secs));
}

export type Tried = { reply: HttpReply; attempts: number;
  waitedMs: number };

/** Sends until a reply that is not retryable, or the tries run out
 * (the last reply is then returned). A network error counts as a try
 * and is thrown on the last one. The caller's abort stops the wait. */
export async function tryHard(h: Http, r: HttpRequest,
  p: RetryPolicy = DEFAULT_RETRY,
  sleep: (ms: number) => Promise<void> =
  (ms) => new Promise((x) => setTimeout(x, ms)),
  random: () => number = Math.random): Promise<Tried> {
  let waited = 0;
  for (let n = 1; ; n++) {
    let reply: HttpReply | undefined;
    try { reply = await h(r); } catch (e) {
      if (n >= p.attempts || r.signal?.aborted) throw e;
    }
    if (reply && (!retryable(reply.status) || n >= p.attempts)) {
      return { reply, attempts: n, waitedMs: waited };
    }
    const w = waitMs(n, p, reply?.headers["retry-after"], random);
    waited += w;
    await sleep(w);
  }
}
