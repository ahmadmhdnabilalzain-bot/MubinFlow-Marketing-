// A reply queued before the passed words were recorded is never sent as
// it lies: the sender holds it, and here the seat drafts a fresh one,
// which goes the same road as any other.
import type {
  MarketingSupportEntry, MarketingSupportReply,
} from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import type { MarketingSupportDrafter } from "./support-answer";
import {
  marketingSupportAsked, marketingSupportLine as line,
  marketingSupportSaid,
} from "./support-asked";
import { marketingSupportReader } from "./support-seats";
import { marketingSupportTell } from "./support-tell";
import {
  marketingSupportOwnerLine, marketingSupportSay,
} from "./support-words";

export async function marketingSupportRewrite(env: { store: MarketingStore;
  now: () => string }, draft: MarketingSupportDrafter,
e: MarketingSupportEntry, prior: readonly MarketingSupportReply[]):
Promise<void> {
  // recorded, waiting, or already written again: nothing to do
  if (prior.some((r) => r.waits || r.passed)) return;
  let held = false;
  for (const r of prior) {
    if (!r.message) continue;
    const m = await env.store.get(e.client, "client-message", r.message);
    held ||= m.ok && m.record.state === "queued";
  }
  if (!held) return;
  const d = await marketingSupportAsked(draft, { seat: e.seat, round: 1,
    client: e.client,
    matter: e.matter, topic: e.topic, lang: e.lang, email: e.email,
    order: e.order, message: e.message, final: true });
  // no draft: the next pass asks again
  if (!d.ok || !marketingSupportSaid(d)) return;
  const od = await env.store.get(e.client, "owner-decision", `od-${e.id}`);
  const plain = { en: line(d.en), ar: line(d.ar) };
  const words = od.ok
    ? marketingSupportOwnerLine(plain, od.record.promisedDays) : plain;
  if (!await marketingSupportTell(env, e, marketingSupportReader(e), e.seat,
    marketingSupportSay(words))) return;
  await env.store.create(e.client, "support-reply", { id: `${e.id}/r8`,
    entry: e.id, client: e.client, round: 8, seat: e.seat,
    outcome: "answered", waits: words, at: env.now() });
}
