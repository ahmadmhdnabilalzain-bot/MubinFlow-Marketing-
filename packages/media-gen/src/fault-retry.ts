// Back-off with jitter for reads only. A call that can spend money is
// made once: `callOnce` classifies its failure and never repeats it
// (the rule already in http.ts). Facts: cookbook part 4, read
// 2026-12-10: safe-client retries are 408, 429, 500, 502, 503, 504.
import { classify } from "./fault-classify";
import type { CallClass, Fault } from "./fault-types";
import type { Http, HttpRequest, HttpResponse } from "./types";

export type RetryOptions = {
  attempts: number; baseMs: number; capMs: number;
  /** A number in [0, 1); injected so a test is exact. */
  random: () => number;
  sleep: (ms: number) => Promise<void>;
  now: () => number;
};

export const DEFAULT_RETRY: Omit<RetryOptions, "sleep" | "now"> = {
  attempts: 4, baseMs: 500, capMs: 30_000, random: Math.random,
};

/** Full jitter: a random wait up to the doubled base, capped; never
 * below a wait the provider asked for. */
export function backoffMs(
  attempt: number, o: Pick<RetryOptions, "baseMs" | "capMs" | "random">,
  floorMs = 0,
): number {
  const top = Math.min(o.capMs, o.baseMs * 2 ** attempt);
  return Math.max(floorMs, Math.floor(o.random() * top));
}

export type Outcome =
  | { ok: true; response: HttpResponse; tries: number }
  | { ok: false; fault: Fault; tries: number };

function failed(
  res: HttpResponse, cls: CallClass, now: number,
): Fault | undefined {
  if (res.status < 400) return undefined;
  return classify({ status: res.status, headers: res.headers,
    body: new TextDecoder().decode(res.body) }, cls, now);
}

async function attempt(
  http: Http, r: HttpRequest, cls: CallClass, now: number,
): Promise<{ res?: HttpResponse; fault?: Fault }> {
  try {
    const res = await http(r);
    const fault = failed(res, cls, now);
    return fault ? { res, fault } : { res };
  } catch (e) {
    return { fault: classify({ error: e }, cls, now) };
  }
}

/** One call, never repeated. For anything that can spend. */
export async function callOnce(
  http: Http, r: HttpRequest, now: () => number = Date.now,
): Promise<Outcome> {
  const a = await attempt(http, r, "paid", now());
  return a.fault ? { ok: false, fault: a.fault, tries: 1 }
    : { ok: true, response: a.res as HttpResponse, tries: 1 };
}

/** A read, status or download call, retried with jitter while the
 * fault says a read may be retried. */
export async function callRead(
  http: Http, r: HttpRequest, o: RetryOptions,
): Promise<Outcome> {
  let last: Fault | undefined;
  let tries = 0;
  for (let i = 0; i < o.attempts; i++) {
    tries = i + 1;
    const a = await attempt(http, r, "read", o.now());
    if (!a.fault) {
      return { ok: true, response: a.res as HttpResponse, tries: i + 1 };
    }
    last = a.fault;
    if (!readable(last) || i === o.attempts - 1) break;
    await o.sleep(backoffMs(i, o, last.waitMs ?? 0));
  }
  return { ok: false, fault: last as Fault, tries };
}

/** Whether a failed read is worth another go. */
export function readable(f: Fault): boolean {
  if (f.kind === "rate") return f.action === "wait";
  return f.kind === "timeout" || (f.kind === "server"
    && f.action === "retry_read");
}
