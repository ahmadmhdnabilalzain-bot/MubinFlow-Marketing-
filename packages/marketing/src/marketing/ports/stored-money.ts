// A money record that is not read, because what it says has been
// removed, leaves the working lists but never in silence: one error
// line with its id and state, and a count for the client's record.
import type { MarketingCollection } from "./collections";

export const MARKETING_MONEY: readonly MarketingCollection[] = [
  "charge", "provider-charge", "top-up", "paid-request", "service-order",
  "signup-order", "signup-payment", "signup-invoice"];

const unplaced = new Map<string, Set<string>>();

export function marketingNoteUnplaced(collection: string,
  record: unknown): void {
  if (!(MARKETING_MONEY as readonly string[]).includes(collection)) return;
  const r = record as { client?: string; id?: string;
    providerRef?: string; state?: string; route?: string };
  const id = r.id ?? r.providerRef;
  const client = r.client ?? "";
  const seen = unplaced.get(client) ?? new Set<string>();
  unplaced.set(client, seen);
  if (seen.has(`${collection}:${id}`)) return;
  seen.add(`${collection}:${id}`);
  console.error(JSON.stringify({ event: "money-record-not-read", client,
    collection, id, state: r.state,
    ...(r.route === undefined ? {} : { route: r.route }) }));
}

/** How many of the client's money records the reads so far have left
 * out. Read the money collections first. */
export const marketingUnplacedMoney = (client: string): number =>
  unplaced.get(client)?.size ?? 0;
