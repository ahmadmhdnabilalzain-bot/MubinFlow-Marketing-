// The one record of each consent: filed when our question goes out,
// settled from what the client wrote after it. A no is kept for good on
// its record; only a new question with its own yes opens the use again.
import { createHash } from "node:crypto";
import {
  MarketingConsent, type MarketingAskKind,
} from "@payroll/contract";
import {
  marketingAskRow, marketingAskRows, marketingAsksOf, marketingAsksSpent,
  marketingPhoneSaid,
} from "./consent-asks";
import { marketingPlain } from "./consent-words";
import { marketingClientChats } from "./consent-chats";
import { marketingAnswerPending, marketingConsentNow }
  from "./consent-state";
import { marketingWithdrawn } from "./consent-withdraw";
import type { MarketingStore } from "../ports";

export const marketingPrint = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

export type MarketingAsk = { client: string; kind: MarketingAskKind;
  subject: string; words: string; at: string;
  /** The chat it goes out in. */
  chat: string };

/** Files our question as it goes out; the record's id, or null when it
 * could not be filed. */
export async function marketingConsentAsk(store: MarketingStore,
  q: MarketingAsk): Promise<string | null> {
  const had = await store.list(q.client, "client-consent");
  if (!had.ok) return null;
  const same = marketingAsksOf(had.records.map((r) => r.record), q.kind,
    q.subject);
  // their answer to the last one is still being read: not asked again
  const last = same.at(-1);
  if (last && await marketingBeingRead(store, last)) return last.id;
  // asked twice already: the account manager asks by phone
  if (marketingAsksSpent(same)) {
    await marketingAskRow(store, q.client, same, q.at);
    return null;
  }
  const chats = await marketingClientChats(store, q.client);
  const after = Object.fromEntries(Object.entries(chats)
    .map(([k, v]) => [k, v.length]));
  const id = `consent-${createHash("sha256").update([q.kind, q.subject,
    q.at, JSON.stringify(after), marketingPlain(q.words)].join("\n"))
    .digest("base64url")}`;
  const record = MarketingConsent.safeParse({ client: q.client, id,
    kind: q.kind, subject: q.subject, words: q.words, askedAt: q.at,
    chat: q.chat, after, answer: "open" });
  // words too long to keep whole are not filed: no question, no yes
  if (!record.success) return null;
  const w = await store.create(q.client, "client-consent", record.data);
  return w.ok || w.code === "exists" ? id : null;
}

/** Whether the client's answer to `q` is still waiting to be read. */
export async function marketingBeingRead(store: MarketingStore,
  q: MarketingConsent): Promise<boolean> {
  const said = await store.list(q.client, "consent-said");
  if (!said.ok) return false;
  return marketingAnswerPending(q,
    await marketingClientChats(store, q.client),
    said.records.map((r) => r.record));
}

/** Every record of the client, settled and kept; newest last. Null when
 * they cannot be read: then nothing is allowed. */
export async function marketingConsentSettle(store: MarketingStore,
  client: string): Promise<MarketingConsent[] | null> {
  const all = await store.list(client, "client-consent");
  if (!all.ok) return null;
  const said = await store.list(client, "consent-said");
  if (!said.ok) return null;
  const chats = await marketingClientChats(store, client);
  const out: MarketingConsent[] = [];
  for (const { record, version } of all.records) {
    const phone = record.phone ?? await marketingPhoneSaid(store, client,
      record, all.records.map((r) => r.record));
    const asked = phone ? { ...record, phone } : record;
    const now = marketingConsentNow(asked, chats,
      said.records.map((r) => r.record));
    let next: MarketingConsent = { ...asked, answer: now.answer,
      ...(now.reply ? { reply: now.reply } : {}) };
    if (now.answer !== record.answer || (phone && !record.phone)) {
      if (next.answer === "no") {
        const took = await marketingWithdrawn(store, next);
        if (took.length) next = { ...next, took };
      }
      const w = await store.replace(client, "client-consent", next,
        version);
      if (!w.ok) return null;
    }
    out.push(next);
  }
  await marketingAskRows(store, client, out);
  return out.sort((a, b) => a.askedAt.localeCompare(b.askedAt));
}
