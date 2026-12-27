// The support page's act (LEDGER 4rm): files an entry for a signed-in
// client (their own e-mail and orders) or for a visitor (an e-mail they
// give), routed by its topic to the senior agent for the matter
// (LEDGER 4rd). The page and the API call this one function.
import { tooLong } from "@payroll/marketing-client-api/limits";
import type { MarketingSupportTopic } from "@payroll/contract";
import { marketingFileSupport } from "@payroll/marketing/marketing";
import { kit } from "../host";
import { tries } from "../limit-store";
import type { Seat } from "../seat";
import { accountOf } from "./mine-api";
import { moneyOf } from "./mine-money";
import { no, yes, type Result } from "./common";

export const SUPPORT_TOPICS: readonly MarketingSupportTopic[] =
  ["complaint", "payment", "delivery", "account", "other"];
export type SupportIn = { topic: string; email?: string | undefined;
  order?: string | undefined; message: string; lang: "en" | "ar";
  /** A visitor's network address; a signed-in person is themselves. */
  visitor?: string | undefined;
  /** Written in an order's chat: counted apart from the support page. */
  chat?: true;
  /** The help ticket raised with it. */
  ticket?: string | undefined };

/** A conversation runs longer than a form: this many times its counts,
 * still bounded, as each message is drafted and checked. */
export const CHAT_TRIES_TIMES = 6;

const operatorClient = () => process.env["MARKETING_OPERATOR_CLIENT"]
  ?? "operator-own";
const EMAIL = /^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/;

/** What a signed-in client sees prefilled: their e-mail and orders. */
export async function supportPrefill(seat: Seat, client: string):
Promise<{ email: string; orders: string[] }> {
  const a = await accountOf(seat, client);
  const m = await moneyOf(seat, client);
  return { email: a.ok ? a.value?.email ?? "" : "",
    orders: m.ok ? m.value.orders.map((o) => o.id) : [] };
}

/** Files the entry; the e-mail and the order of a client come from
 * their own record, never from the form. */
export async function fileSupport(seat: Seat | null, client: string | null,
  i: SupportIn): Promise<Result<{ ref: string }>> {
  const topic = SUPPORT_TOPICS.find((t) => t === i.topic);
  if (!topic) return no("bad-input", "choose what this is about");
  if (tooLong(i.message, "support")) {
    return no("too-long", "shorten the words and send them again");
  }
  let email = (i.email ?? "").trim().toLowerCase();
  let order = i.order?.trim() || undefined;
  if (seat && client) {
    const mine = await supportPrefill(seat, client);
    if (order && !mine.orders.includes(order)) {
      return no("bad-input", "that order is not yours");
    }
    email = mine.email;
  } else order = undefined;
  if (!EMAIL.test(email)) return no("bad-email", "give an e-mail address");
  const k = await kit();
  const count = k.prod?.tries ?? { hit: tries };
  const limit = i.chat ? { hit: (key: string, max: number, ms: number) =>
    count.hit(`chat:${key}`, max * CHAT_TRIES_TIMES, ms) } : count;
  const r = await marketingFileSupport({ store: k.ports.store,
    now: () => new Date().toISOString(), fallbackClient: operatorClient(),
    forwardTo: process.env["SUPPORT_FORWARD_TO"],
    limit },
  { client: seat ? client : null, topic, email, order,
    visitor: seat?.signer.userId ?? i.visitor ?? "local",
    message: i.message.trim(), lang: i.lang,
    ...(i.chat ? { chat: true as const } : {}),
    ...(i.ticket ? { ticket: i.ticket } : {}) });
  return r.ok ? yes({ ref: r.entry.id }) : no(r.code, r.message);
}
