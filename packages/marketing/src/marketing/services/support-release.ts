// A matter passed up is written to the client only once the seat that
// passed it has confirmed what the seat above did (the talk rule). Until
// then the words wait on the reply record. A talk ruled against sends
// nothing: the account manager is told.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";
import type { MarketingStore } from "../ports/store";
import type { MarketingSupportDrafter } from "./support-answer";
import { marketingSupportPassed } from "./support-passed";
import { marketingSupportHeld } from "./support-reask";

export const marketingSupportQueue = async (env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, id: string,
text: { en: string; ar: string }) => {
  const m = await env.store.create(e.client, "client-message", {
    id, client: e.client, direction: "out", state: "queued",
    reason: "support-reply", text, to: e.email, at: env.now() });
  return m.ok || m.code === "exists";
};

/** Queues what waits, where its talk is confirmed. */
export async function marketingSupportRelease(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter,
e: MarketingSupportEntry, prior: readonly MarketingSupportReply[]):
Promise<boolean> {
  const held = prior.filter((r) => r.waits && r.message)
    .sort((a, b) => a.round - b.round).at(-1);
  if (!held) return true;
  const t = await env.store.get(e.client, "consult",
    marketingKeyedId("talk-support", e.client, e.id));
  if (!t.ok || t.record.state !== "confirmed") return t.ok;
  if (t.record.stands === false) {
    return marketingSupportHeld(env.store, e, t.record.to, env.now());
  }
  const last = await marketingSupportPassed(env, draft, e, held, t.record);
  return last !== null
    && marketingSupportQueue(env, e, last.message!, last.waits!);
}
