// The price of one Sync lip-sync generation, checked before the call:
// output frames times the model's rate per frame, rounded up, from the
// table in `prices-sync.ts`. Refuses a stale table or a cost over the
// ceiling the caller set. No call is made.
import { refuse } from "./answer";
import { syncPriceAgeDays, syncPriceOf } from "./prices-sync";
import { billedSeconds, refusal, SyncRequest } from "./sync-request";
import type { Failure } from "./types";

export const SYNC_MAX_AGE_DAYS = 45;

export type SyncQuote = { frames: number; seconds: number;
  micros: number };

/** Frames and micros for this request; the caller has checked it. */
export function syncQuote(r: SyncRequest): SyncQuote {
  const seconds = billedSeconds(r);
  const frames = Math.ceil(seconds * r.fps - 1e-9);
  return { frames, seconds, micros: syncPriceOf(`frame:${r.model}`,
    frames) };
}

/** Parses, checks and prices a request: a quote or a refusal. */
export function syncEstimate(input: unknown, o: { today: string;
  maxMicros: number; maxAgeDays?: number }):
{ ok: true; request: SyncRequest; quote: SyncQuote } | Failure {
  const p = SyncRequest.safeParse(input);
  if (!p.success) return refuse("sync: " + p.error.issues.map((i) =>
    `${i.path.join(".") || "request"}: ${i.message}`).join("; "));
  const why = refusal(p.data);
  if (why) return refuse(`sync: ${why}`);
  const age = syncPriceAgeDays(o.today);
  if (!(age >= 0) || age > (o.maxAgeDays ?? SYNC_MAX_AGE_DAYS)) {
    return refuse(`sync: the price table is ${age} days old; read the `
      + "pricing page again before a paid call");
  }
  const quote = syncQuote(p.data);
  if (quote.micros > o.maxMicros) return refuse(`sync: the call may `
    + `cost USD ${(quote.micros / 1e6).toFixed(2)}, over the `
    + `USD ${(o.maxMicros / 1e6).toFixed(2)} allowed`);
  return { ok: true, request: p.data, quote };
}
