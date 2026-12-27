// A paid order's chat takes a client's message while the order is made
// and for the days after it is delivered (LEDGER 4qp: the work is done
// by agents, the client asks in the chat). The message goes the one
// checked reply road, under the order, to the Account Manager.
import type { HostKit } from "../kit";
import { SERVICE_CHATS } from "../../lib/service-chats";
import { socialDeliveries } from "../social-view";
import type { Seat } from "../seat";
import { moneyOf } from "./mine-money";
import { no, yes, type Result } from "./common";
import { fileSupport } from "./support";
import type { Said } from "./mine-thread";

/** How long after a delivery the order's chat still takes a message. */
export const CHAT_DAYS_AFTER = 30;
const DAY = 86_400_000;

/** When the order's work was last delivered, if it was. */
async function deliveredAt(k: HostKit, client: string, order: string) {
  const s = k.ports.store;
  const [jobs, sent, social] = await Promise.all([
    s.list(client, "job", (j) => j.order === order),
    s.list(client, "job-delivery"), socialDeliveries(client)]);
  const mine = new Set(jobs.ok
    ? jobs.records.map((j) => j.record.number) : []);
  return [...(sent.ok ? sent.records.map((d) => d.record)
    .filter((d) => mine.has(d.jobNumber)) : []),
  ...social.filter((d) => d.order === order)]
    .map((d) => Date.parse(d.at)).sort((a, b) => b - a)[0];
}

/** The orders of this service whose chat takes a message now. */
export async function ordersToAsk(k: HostKit, seat: Seat, client: string,
  service: string, now = Date.now()): Promise<string[]> {
  const m = await moneyOf(seat, client);
  const open: string[] = [];
  for (const o of m.ok ? m.value.orders : []) {
    // a paid order is never left without a chat: one with no service on
    // record takes words on every tab, and no service is guessed for it
    const named = o.services.length > 0;
    if (!o.paidAt || (named ? !o.services.includes(service)
      : o.tier === "study")) continue;
    const done = await deliveredAt(k, client, o.id);
    if (done === undefined || now - done <= CHAT_DAYS_AFTER * DAY) {
      open.push(o.id);
    }
  }
  return open;
}

/** Where a reply goes when no other chat of the service is open. */
export async function replyToOrder(k: HostKit, seat: Seat, client: string,
  service: string):
  Promise<{ chat: "order"; job: string; jobs: string[] } | null> {
  const jobs = await ordersToAsk(k, seat, client, service);
  return jobs.length ? { chat: "order", job: jobs[0]!, jobs } : null;
}

/** The client's words, filed under the order for the Account Manager. */
export async function askOfOrder(seat: Seat, client: string,
  order: string, text: string): Promise<Result<true>> {
  const r = await fileSupport(seat, client, { topic: "other", order,
    message: text, chat: true,
    lang: /\p{Script=Arabic}/u.test(text) ? "ar" : "en" });
  return r.ok ? yes(true) : no(r.code, r.message);
}

/** What the client wrote in an order's chat, for the thread. */
export async function askedOfOrders(k: HostKit, client: string) {
  const l = await k.ports.store.list(client, "support-entry",
    (e) => e.signedIn && e.order !== undefined);
  return (l.ok ? l.records : []).map(({ record: e }): Said => ({
    // the order it is about is said beside the words
    id: e.id, reason: "order-chat",
    jobNumber: e.order as Said["jobNumber"], text: { en: e.message,
      ar: e.message }, at: e.at, direction: "in" }));
}

/** The tab Messages opens on when none is asked: the website's where it
 * takes a reply, else the first service whose paid order does. */
export async function openingService(k: HostKit, seat: Seat,
  client: string, websiteTakes: boolean): Promise<string> {
  if (websiteTakes) return "website";
  for (const s of SERVICE_CHATS.filter((x) => x.launch && x.route)) {
    const id = s.intake ?? s.id;
    if ((await ordersToAsk(k, seat, client, id)).length) return id;
  }
  return "website";
}

/** Where else the client may write, offered on a tab that takes none. */
export async function elsewhereToAsk(k: HostKit, seat: Seat,
  client: string, not: string) {
  for (const s of SERVICE_CHATS.filter((x) => x.launch && x.route)) {
    if ((s.intake ?? s.id) === not) continue;
    const [job] = await ordersToAsk(k, seat, client, s.intake ?? s.id);
    if (job) return { service: s, job };
  }
  return null;
}
