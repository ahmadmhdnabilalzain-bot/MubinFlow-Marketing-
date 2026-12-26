// The logo order's events kept as service records (LEDGER 4rp, 4qx):
// one list of events per order, and the list of a client's orders. A
// verified payment is added here as the order's `paid` event, once per
// payment event id: nothing else marks a logo order paid. The brief the
// client confirmed before paying is recorded with it.
import type { LogoEvent } from "./logo-order";
import type { LogoEvents } from "./logo-ports";
import type { ServiceRecords } from "./records";

const EVENTS = "logo-order-events", ORDERS = "logo-orders";

export function logoEventsOver(records: ServiceRecords): LogoEvents {
  return {
    orders: async (c) => await records.get<string[]>(ORDERS, c) ?? [],
    list: async (c, o) => await records.get<LogoEvent[]>(EVENTS,
      `${c}/${o}`) ?? [],
    async add(c, o, e) {
      const now = await records.get<LogoEvent[]>(EVENTS, `${c}/${o}`) ?? [];
      await records.put(EVENTS, `${c}/${o}`, [...now, e]);
      const all = await records.get<string[]>(ORDERS, c) ?? [];
      if (!all.includes(o)) await records.put(ORDERS, c, [...all, o]);
    },
  };
}

/** Puts a verified payment on a logo order: the intake and the brief
 * the client confirmed stand before it, then `paid`, once per event.
 * Their yes to the whole brief is its approval (LEDGER 5dw): the link
 * opens on nothing less, so no second yes is asked after it.
 * Answers whether this call paid the order. */
export async function recordLogoPayment(records: ServiceRecords,
  client: string, order: string, eventId: string,
  at?: string): Promise<boolean> {
  const ev = logoEventsOver(records);
  const seen = await records.get<string[]>("logo-payments", client) ?? [];
  if (seen.includes(eventId)) return false;
  const have = new Set((await ev.list(client, order)).map((e) => e.kind));
  if (!have.has("intake")) await ev.add(client, order, { kind: "intake" });
  if (!have.has("brief-confirmed")) {
    await ev.add(client, order, { kind: "brief-confirmed" });
  }
  if (!have.has("brief-approved")) await ev.add(client, order,
    { kind: "brief-approved", said: "yes", at: at ?? "" });
  // no confirmation time is held here: those two stay undated
  if (!have.has("paid")) await ev.add(client, order,
    { kind: "paid", ...(at ? { at } : {}) });
  await records.put("logo-payments", client, [...seen, eventId]);
  return true;
}
