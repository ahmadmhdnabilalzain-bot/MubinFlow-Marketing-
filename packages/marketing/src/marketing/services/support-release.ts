// A matter passed up is written to the client only once the seat that
// passed it has confirmed what the seat above did (the talk rule). Until
// then the words wait on the reply record. A talk ruled against sends
// nothing until a new reply is read (support-ruled.ts).
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import { marketingKeyedId } from "./common";
import type { MarketingStore } from "../ports/store";
import type { MarketingSupportDrafter } from "./support-answer";
import { marketingSupportPassed } from "./support-passed";
import { marketingSupportRuled } from "./support-ruled";
import { marketingTalkDue } from "@payroll/engine/marketing";

export const marketingSupportQueue = async (env: { store: MarketingStore;
  now: () => string }, e: MarketingSupportEntry, id: string,
text: { en: string; ar: string }) => {
  const m = await env.store.create(e.client, "client-message", {
    id, client: e.client, direction: "out", state: "queued",
    reason: "support-reply", text, to: e.email, at: env.now() });
  return m.ok || m.code === "exists";
};

/** Queues what waits, where its talk is confirmed; a talk ruled
 * against is first answered anew. */
export async function marketingSupportRelease(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter,
e: MarketingSupportEntry, prior: readonly MarketingSupportReply[]):
Promise<boolean> {
  const t = await env.store.get(e.client, "consult",
    marketingKeyedId("talk-support", e.client, e.id));
  if (!t.ok) return t.code === "not-found";
  if (t.record.state !== "confirmed") return true;
  if (marketingTalkDue(t.record)) {
    return marketingSupportRuled(env, draft, e, prior, t.record, t.version);
  }
  const held = prior.filter((r) => r.waits && r.message)
    .sort((a, b) => a.round - b.round).at(-1);
  if (!held) return true;
  const last = await marketingSupportPassed(env, draft, e, held, t.record);
  if (last === null
    || !await marketingSupportQueue(env, e, last.message!, last.waits!)) {
    return false;
  }
  return t.record.stands !== false || closed(env, e.client, t.record.id);
}

/** The reply is sent: the alarm of an unsent one has no cause left. */
async function closed(env: { store: MarketingStore; now: () => string },
  client: string, talk: string): Promise<boolean> {
  const l = await env.store.list(client, "alarm", (a) =>
    a.kind === "talk-held" && a.subject.startsWith(`talk ${talk}`)
    && a.answer === undefined && a.closedAt === undefined);
  if (!l.ok) return false;
  for (const { record, version } of l.records) {
    const w = await env.store.replace(client, "alarm",
      { ...record, closedAt: env.now() }, version);
    if (!w.ok) return false;
  }
  return true;
}
