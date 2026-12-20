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

export type MarketingSupportEnv = { store: MarketingStore;
  now: () => string;
  /** The client entries of visitors with no account are filed under. */
  fallbackClient: string };
export type MarketingSupportInput = {
  /** The signed-in client, or none for a visitor. */
  client: string | null; topic: MarketingSupportTopic; email: string;
  order?: string | undefined; message: string; lang: "en" | "ar" };

const ACK = { en: "We have your message and will reply by e-mail.",
  ar: "استلمنا رسالتك وسنرد عليك عبر البريد الإلكتروني." };

/** Files the entry and queues its acknowledgement. */
export async function marketingFileSupport(env: MarketingSupportEnv,
  i: MarketingSupportInput): Promise<MarketingAnswer<
  { entry: MarketingSupportEntry }, string>> {
  const client = i.client ?? env.fallbackClient;
  const route = marketingSupportRoute(i.topic);
  for (let tries = 0; tries < 5; tries += 1) {
    const all = await env.store.list(client, "support-entry");
    if (!all.ok) return marketingRefuse("store-failed", all.message);
    const id = `sp-${client}-`
      + String(all.records.length + 1 + tries).padStart(4, "0");
    const parsed = Entry.safeParse({ id, client, signedIn: i.client !== null,
      topic: i.topic, email: i.email, ...(i.order ? { order: i.order }
        : {}), message: i.message, lang: i.lang, at: env.now(),
      seat: route.seat, escalatesTo: route.escalatesTo, state: "open" });
    if (!parsed.success) return marketingRefuse("invalid-input",
      parsed.error.issues.map((x) => x.message).join("; "));
    const put = await env.store.create(client, "support-entry",
      parsed.data);
    if (!put.ok && put.code === "exists") continue;
    if (!put.ok) return marketingRefuse("store-failed", put.message);
    const msg = await env.store.create(client, "client-message", {
      id: `msg-${id}`, client, direction: "out", state: "queued",
      reason: "support-received", text: ACK, at: parsed.data.at });
    if (!msg.ok) return marketingRefuse("store-failed", msg.message);
    return marketingOk({ entry: parsed.data });
  }
  return marketingRefuse("store-failed", "no free entry number");
}
