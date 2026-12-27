// The owner's typed decision on a matter the last seat sent up (LEDGER
// 4td): approve, decline, or reply in their own words. It files the
// answer once (the log) and queues the client's answer in both
// languages. It moves no money: a refund the owner approves is carried
// out by the payment side, which this does not touch.
import {
  marketingClientLine, type MarketingOwnerAnswer,
} from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStore } from "../ports/store";
import { marketingSupportSettled } from "./support-close";

export type MarketingDecision =
  | { kind: "approve" | "decline" }
  | { kind: "reply"; en: string; ar: string };

const WORDS = {
  approve: marketingClientLine("support-decide.approve"),
  decline: marketingClientLine("support-decide.decline") };
/** What a reply record holds (the contract's ceiling). */
const REPLY_HELD = 1200;
const one = (s: string) => s.replace(/\s+/g, " ").trim();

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
  if (e.record.state === "closed") return marketingRefuse("already-decided",
    "the matter was answered and closed already");
  const text = i.kind === "reply"
    ? { en: one(i.en), ar: one(i.ar) } : WORDS[i.kind];
  if (!text.en || !text.ar) return marketingRefuse("invalid-input",
    "a reply is written in English and in Arabic");
  if (Math.max(text.en.length, text.ar.length) > REPLY_HELD) {
    return marketingRefuse("invalid-input", `a reply is ${REPLY_HELD} `
      + "characters or less; nothing was sent");
  }
  const answer: MarketingOwnerAnswer = { id, decision: d.record.id,
    entry: d.record.entry, client: i.client, kind: i.kind, text,
    by: i.by, at: env.now() };
  // filed and queued in one write: the client is sent what is logged
  const done = await env.store.transaction(i.client, async (tx) => {
    const put = await tx.create(i.client, "owner-answer", answer);
    if (!put.ok) return put;
    const sent = await tx.create(i.client, "client-message", {
    id: `msg-${id}`, client: i.client, direction: "out", state: "queued",
    reason: "owner-answer", text, to: e.record.email, at: answer.at });
    return sent.ok || sent.code === "exists" ? marketingOk() : sent;
  });
  if (!done.ok) return marketingRefuse(done.code === "exists"
    ? "already-decided" : "store-failed", done.message);
  // the entry, its ticket and its rows close with the answer; a write
  // that fails is made good by the next pass of the promise clock
  await marketingSupportSettled(env.store, e.record, answer.at);
  return marketingOk({ answer });
}
