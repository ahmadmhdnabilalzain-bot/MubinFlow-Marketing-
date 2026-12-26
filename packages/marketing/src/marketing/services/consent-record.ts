// The one record of each consent: filed when our question goes out,
// settled from what the client wrote after it. A no is kept for good on
// its record; only a new question with its own yes opens the use again.
import { createHash } from "node:crypto";
import {
  MarketingConsent, type MarketingConsentAnswer,
  type MarketingAskKind,
} from "@payroll/contract";
import { marketingPlain, marketingSaid, marketingTakesBack }
  from "./consent-words";
import {
  marketingAnswerParts, marketingClientChats, type MarketingChats,
} from "./consent-chats";
import { marketingWithdrawn } from "./consent-withdraw";
import type { MarketingStore } from "../ports";

export const marketingPrint = (bytes: Uint8Array): string =>
  createHash("sha256").update(bytes).digest("hex");

export type MarketingAsk = { client: string; kind: MarketingAskKind;
  subject: string; words: string; at: string };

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
    after, answer: "open" });
  // words too long to keep whole are not filed: no question, no yes
  if (!record.success) return null;
  const w = await store.create(q.client, "client-consent", record.data);
  return w.ok || w.code === "exists" ? id : null;
}

/** The answer as the chats now stand. A no never changes. */
export function marketingConsentNow(q: MarketingConsent,
  chats: MarketingChats): { answer: MarketingConsentAnswer;
    reply: string } {
  if (q.answer === "no") return { answer: "no", reply: q.reply ?? "" };
  const p = marketingAnswerParts(q, chats);
  // a plain no that answers no question of ours is heard too
  const back = p.later.map((l) => l.unasked
    && marketingSaid([l.text]) === "no" ? "no" as const
    : marketingTakesBack(l.text));
  const whole = p.answer.join("\n");
  // an answer too long to keep whole is no plain yes
  const reply = whole.length > 4000 ? "" : whole;
  const first = p.answer.length > 0 ? marketingSaid(p.answer)
    : p.closed ? "closed" : "open";
  if (first === "no" || back.includes("no")) {
    return { answer: "no", reply };
  }
  const doubt = back.includes("unclear") || whole.length > 4000;
  return { answer: doubt ? "unclear" : first, reply };
}

/** Every record of the client, settled and kept; newest last. Null when
 * they cannot be read: then nothing is allowed. */
export async function marketingConsentSettle(store: MarketingStore,
  client: string): Promise<MarketingConsent[] | null> {
  const all = await store.list(client, "client-consent");
  if (!all.ok) return null;
  const chats = await marketingClientChats(store, client);
  const out: MarketingConsent[] = [];
  for (const { record, version } of all.records) {
    const now = marketingConsentNow(record, chats);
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
