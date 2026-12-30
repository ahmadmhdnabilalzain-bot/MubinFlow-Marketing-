// Files a support entry (LEDGER 4rm): the record, routed to the senior
// agent for its matter (LEDGER 4rd), and one acknowledgement queued in
// the client record's outbox. Nothing is sent from here and no person
// is told: the seat reads its entries.
import { marketingCardRefusal } from "./card-words";
import {
  MARKETING_RUNAWAY_CHARS, marketingClientLine,
  MarketingSupportEntry as Entry,
  type MarketingSupportTopic,
} from "@payroll/contract";
import type { MarketingSupportEntry } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStore } from "../ports/store";
import { marketingSupportRoute } from "./support-seats";

/** Counts tries: 0 when this one is counted, else the seconds to wait.
 * The production host keeps the counts in its database. */
export interface MarketingTryCounter {
  hit(key: string, max: number, ms: number): Promise<number>;
}

/** Entries in one hour: from one e-mail address, and from one visitor. */
export const MARKETING_SUPPORT_TRIES = { address: 5, visitor: 10 };
const HOUR = 3_600_000;

export type MarketingSupportEnv = { store: MarketingStore;
  /** No counter, no filing. */
  limit?: MarketingTryCounter | undefined;
  now: () => string;
  /** The client entries of visitors with no account are filed under. */
  fallbackClient: string;
  /** The owner's management address (LEDGER 4rt), from configuration
   * only; absent: the forward is marked "no address". */
  forwardTo?: string | undefined };
export type MarketingSupportInput = {
  /** The signed-in client, or none for a visitor. */
  client: string | null; topic: MarketingSupportTopic; email: string;
  /** Who is asking: the signed-in person, or the visitor's network. */
  visitor: string;
  order?: string | undefined; message: string; lang: "en" | "ar";
  /** The help ticket raised with it. */
  ticket?: string | undefined;
  /** Written in an order's chat: it is answered there, not by mail. */
  chat?: true | undefined };

const one = (s: string) => s.replace(/\s+/g, " ").trim();
const ACK = marketingClientLine("support-entry.ack");
const CHAT_ACK = marketingClientLine("support-entry.ackChat");

/** Files the entry and queues its acknowledgement. */
export async function marketingFileSupport(env: MarketingSupportEnv,
  i: MarketingSupportInput): Promise<MarketingAnswer<
  { entry: MarketingSupportEntry }, string>> {
  const card = marketingCardRefusal(i.message);
  if (card) return card;
  const client = i.client ?? env.fallbackClient;
  const message = one(i.message);
  const forwardTo = env.forwardTo?.trim() || undefined;
  const route = marketingSupportRoute(i.topic);
  const over = await counted(env.limit, i.email, i.visitor);
  if (over) return over;
  for (let tries = 0; tries < 5; tries += 1) {
    const all = await env.store.list(client, "support-entry");
    if (!all.ok) return marketingRefuse("store-failed", all.message);
    const id = `sp-${client}-`
      + String(all.records.length + 1 + tries).padStart(4, "0");
    const parsed = Entry.safeParse({ id, client, signedIn: i.client !== null,
      topic: i.topic, email: i.email, ...(i.order ? { order: i.order }
        : {}), ...(i.ticket ? { ticket: i.ticket } : {}), message,
      lang: i.lang, at: env.now(),
      matter: route.matter, seat: route.seat,
      escalatesTo: route.escalatesTo,
      forward: forwardTo ? "queued" : "no-address", state: "open" });
    if (!parsed.success) return marketingRefuse("invalid-input",
      parsed.error.issues.map((x) => x.message).join("; "));
    // the entry and its messages are kept together, or none of them
    const put = await env.store.transaction(client, async (tx) => {
      const made = await tx.create(client, "support-entry", parsed.data);
      if (!made.ok) return made;
      const msg = await tx.create(client, "client-message", {
        id: `msg-${id}`, client, direction: "out", state: "queued",
        reason: "support-received", text: i.chat ? CHAT_ACK : ACK,
        to: i.email,
        at: parsed.data.at });
      if (!msg.ok || !forwardTo) return msg.ok ? marketingOk() : msg;
      for (const [n, line] of forwardTexts(parsed.data).entries()) {
        const fwd = await tx.create(client, "client-message", {
          id: n ? `fwd-${id}-${n + 1}` : `fwd-${id}`, client,
          direction: "out", state: "queued", reason: "support-forward",
          text: line, to: forwardTo, at: parsed.data.at });
        if (!fwd.ok) return fwd;
      }
      return marketingOk();
    });
    if (!put.ok && put.code === "exists") continue;
    if (!put.ok) return marketingRefuse("store-failed", put.message);
    return marketingOk({ entry: parsed.data });
  }
  return marketingRefuse("store-failed", "no free entry number");
}

/** Counts this filing against its address and its visitor; the
 * refusal when either is past its limit or cannot be counted. */
async function counted(limit: MarketingTryCounter | undefined,
  email: string, visitor: string) {
  if (!limit) {
    return marketingRefuse("no-limit", "support is not taken here now");
  }
  const max = MARKETING_SUPPORT_TRIES;
  const wait = await limit.hit(`support-address:${email.toLowerCase()}`,
    max.address, HOUR) || await limit.hit(`support-visitor:${visitor}`,
    max.visitor, HOUR);
  return wait ? marketingRefuse("too-many", "too many messages; try again "
    + "later") : null;
}

/** What one queued line holds beside its own opening words. */
const ROOM = MARKETING_RUNAWAY_CHARS - 1_000;

/** The copy for the owner: who, what about, all they wrote; one mail,
 * or numbered ones when it is longer than a mail's line holds. */
function forwardTexts(e: MarketingSupportEntry) {
  const body = `${e.topic} | ${e.email} | `
    + `${e.signedIn ? "client " + e.client : "visitor"}`
    + `${e.order ? " | order " + e.order : ""} | seat ${e.seat} | `
    + e.message;
  return body.match(new RegExp(`.{1,${ROOM}}`, "gsu"))!.map((part) =>
    marketingClientLine("support-entry.forward",
      { id: e.id, body: part }));
}
