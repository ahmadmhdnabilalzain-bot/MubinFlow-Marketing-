// Files a support entry (LEDGER 4rm): the record, routed to the senior
// agent for its matter (LEDGER 4rd), and one acknowledgement queued in
// the client record's outbox. Nothing is sent from here and no person
// is told: the seat reads its entries.
import {
  MarketingSupportEntry as Entry, type MarketingSupportTopic,
} from "@payroll/contract";
import type { MarketingSupportEntry } from "@payroll/contract";
import { marketingOk, marketingRefuse, type MarketingAnswer }
  from "../ports/common";
import type { MarketingStore } from "../ports/store";
import { marketingSupportRoute } from "./support-seats";
import { marketingArabicIn } from "@payroll/contract/arabic-in";
import arGroup from
  "../../../../../org/client-arabic/groups/services-support-entry.json";
const arIn = marketingArabicIn("services-support-entry", arGroup);

export type MarketingSupportEnv = { store: MarketingStore;
  now: () => string;
  /** The client entries of visitors with no account are filed under. */
  fallbackClient: string;
  /** The owner's management address (LEDGER 4rt), from configuration
   * only; absent: the forward is marked "no address". */
  forwardTo?: string | undefined };
export type MarketingSupportInput = {
  /** The signed-in client, or none for a visitor. */
  client: string | null; topic: MarketingSupportTopic; email: string;
  order?: string | undefined; message: string; lang: "en" | "ar" };

const one = (s: string) => s.replace(/\s+/g, " ").trim();
const ACK = { en: "We have your message and will reply by e-mail.",
  ar: arIn("k001", "We have your message and will reply by e-mail.") };

/** Files the entry and queues its acknowledgement. */
export async function marketingFileSupport(env: MarketingSupportEnv,
  i: MarketingSupportInput): Promise<MarketingAnswer<
  { entry: MarketingSupportEntry }, string>> {
  const client = i.client ?? env.fallbackClient;
  const message = one(i.message);
  const forwardTo = env.forwardTo?.trim() || undefined;
  const route = marketingSupportRoute(i.topic);
  for (let tries = 0; tries < 5; tries += 1) {
    const all = await env.store.list(client, "support-entry");
    if (!all.ok) return marketingRefuse("store-failed", all.message);
    const id = `sp-${client}-`
      + String(all.records.length + 1 + tries).padStart(4, "0");
    const parsed = Entry.safeParse({ id, client, signedIn: i.client !== null,
      topic: i.topic, email: i.email, ...(i.order ? { order: i.order }
        : {}), message, lang: i.lang, at: env.now(),
      matter: route.matter, seat: route.seat,
      escalatesTo: route.escalatesTo,
      forward: forwardTo ? "queued" : "no-address", state: "open" });
    if (!parsed.success) return marketingRefuse("invalid-input",
      parsed.error.issues.map((x) => x.message).join("; "));
    const put = await env.store.create(client, "support-entry",
      parsed.data);
    if (!put.ok && put.code === "exists") continue;
    if (!put.ok) return marketingRefuse("store-failed", put.message);
    const msg = await env.store.create(client, "client-message", {
      id: `msg-${id}`, client, direction: "out", state: "queued",
      reason: "support-received", text: ACK, to: i.email,
      at: parsed.data.at });
    if (!msg.ok) return marketingRefuse("store-failed", msg.message);
    if (forwardTo) {
      const fwd = await env.store.create(client, "client-message", {
        id: `fwd-${id}`, client, direction: "out", state: "queued",
        reason: "support-forward", text: forwardText(parsed.data),
        to: forwardTo, at: parsed.data.at });
      if (!fwd.ok) return marketingRefuse("store-failed", fwd.message);
    }
    return marketingOk({ entry: parsed.data });
  }
  return marketingRefuse("store-failed", "no free entry number");
}

/** The copy for the owner: who, what about, what they wrote. */
function forwardText(e: MarketingSupportEntry) {
  const body = `${e.topic} | ${e.email} | `
    + `${e.signedIn ? "client " + e.client : "visitor"}`
    + `${e.order ? " | order " + e.order : ""} | seat ${e.seat} | `
    + e.message.slice(0, 700);
  return { en: `Support entry ${e.id}: ${body}`,
    ar:
      arIn("k002", `Support entry ${e.id}: ${body}`, { s0: e.id, s1: body }) };
}
