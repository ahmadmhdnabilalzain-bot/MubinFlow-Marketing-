// The owner's typed decision on a matter the last seat sent up (LEDGER
// 4td): approve, decline, or reply in their own words. It files the
// answer once (the log) and queues the client's answer in both
// languages. It moves no money: a refund the owner approves is carried
// out by the payment side, which this does not touch.
import type { MarketingOwnerAnswer } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStore } from "../ports/store";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../../org/client-arabic/groups/services-support-decide.json";
const arIn = marketingArabicIn("services-support-decide", arGroup);

export type MarketingDecision =
  | { kind: "approve" | "decline" }
  | { kind: "reply"; en: string; ar: string };

const WORDS = {
  approve: { en: "Management has approved your request. We will carry "
    + "it out and write to you with the details.",
  ar:
    arIn("k001",
      "Management has approved your request. We will carry it out and "
      + "write to you with the details.") },
  decline: { en: "Management has looked at your request and cannot "
    + "approve it. Everything agreed in your order stays as it is.",
  ar:
    arIn("k002",
      "Management has looked at your request and cannot approve it. "
      + "Everything agreed in your order stays as it is.") } };
const one = (s: string) => s.replace(/\s+/g, " ").trim().slice(0, 1200);

type Env = { store: MarketingStore; now: () => string };
type A = Promise<MarketingAnswer<{ answer: MarketingOwnerAnswer }, string>>;

/** Answers one decision, once. `by` names the owner who typed it. */
export async function marketingDecide(env: Env, i: { client: string;
  decision: string; by: string } & MarketingDecision): A {
  const d = await env.store.get(i.client, "owner-decision", i.decision);
  if (!d.ok) return marketingRefuse("not-found", "no such decision");
  const id = `oa-${d.record.entry}`;
  const was = await env.store.get(i.client, "owner-answer", id);
  if (was.ok) return marketingRefuse("already-decided",
    "this decision was answered already");
  const e = await env.store.get(i.client, "support-entry", d.record.entry);
  if (!e.ok) return marketingRefuse("not-found", "the entry is gone");
  const text = i.kind === "reply"
    ? { en: one(i.en), ar: one(i.ar) } : WORDS[i.kind];
  if (!text.en || !text.ar) return marketingRefuse("invalid-input",
    "a reply is written in English and in Arabic");
  const answer: MarketingOwnerAnswer = { id, decision: d.record.id,
    entry: d.record.entry, client: i.client, kind: i.kind, text,
    by: i.by, at: env.now() };
  const sent = await env.store.create(i.client, "client-message", {
    id: `msg-${id}`, client: i.client, direction: "out", state: "queued",
    reason: "owner-answer", text, to: e.record.email, at: answer.at });
  if (!sent.ok && sent.code !== "exists") {
    return marketingRefuse("store-failed", sent.message);
  }
  const put = await env.store.create(i.client, "owner-answer", answer);
  if (!put.ok) return marketingRefuse(put.code === "exists"
    ? "already-decided" : "store-failed", put.message);
  return marketingOk({ answer });
}
