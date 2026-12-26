// The one record of each consent: filed when our question goes out,
// settled from what the client wrote after it. A no is kept for good on
// its record; only a new question with its own yes opens the use again.
import { createHash } from "node:crypto";
import {
  MarketingConsent, type MarketingAskKind,
} from "@payroll/contract";
import { marketingPlain } from "./consent-words";
import { marketingClientChats } from "./consent-chats";
import { marketingConsentNow } from "./consent-state";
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
    const now = marketingConsentNow(record, chats,
      said.records.map((r) => r.record));
    let next: MarketingConsent = { ...record, answer: now.answer,
      ...(now.reply ? { reply: now.reply } : {}) };
    if (now.answer !== record.answer) {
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
  return out.sort((a, b) => a.askedAt.localeCompare(b.askedAt));
}
