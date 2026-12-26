// A support seat that gives nothing usable, or fails, is one unanswered
// ask on the one clock: at once, 10 minutes, an hour, six hours, then
// every six, without end. Only a refusal before the call, for the spend
// cap, is something else. The third silence files the matter's talk and
// its row, and the client gets the line that management decides.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import { marketingTalkWakeSlot } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports/store";

/** Silences before the matter is told. */
export const MARKETING_SILENT_TOLD = 3;

/** Files one unanswered ask. `held` gives the times of every silence
 * once there are enough to tell the matter; null is a refused write. */
export async function marketingSupportSilent(env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, seat: string,
round: number, prior: readonly MarketingSupportReply[]):
  Promise<{ held: string[] | undefined } | null> {
  const had = prior.filter((r) => r.round === round && r.id.includes("/s"))
    .map((r) => r.at).sort();
  const n = had.length + 1, at = env.now();
  const until = marketingTalkWakeSlot(had[0] ?? at, n > 1 ? at : undefined);
  const w = await env.store.create(e.client, "support-reply", {
    id: `${e.id}/s${round}-${n}`, entry: e.id, client: e.client, round,
    seat, outcome: "deferred", until, at });
  if (!w.ok && w.code !== "exists") return null;
  return { held: n < MARKETING_SILENT_TOLD ? undefined : [...had, at] };
}
