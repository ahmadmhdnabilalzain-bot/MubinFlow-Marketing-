// The client's yes to the whole brief, kept on the order it was given
// for (LEDGER 5dw): the chat is one record per service, so a second order
// would drop the first one's yes. `null` takes it back (a reopen).
import type { MarketingStore } from "../ports";

export type MarketingOrderYes = { at: string; by: string; hash: string };

/** False only when the order is on file and the write was refused. A
 * chat with no order on file yet has nothing to mark. */
export async function marketingYesOnOrder(
  store: Pick<MarketingStore, "get" | "replace">, client: string,
  order: string, yes: MarketingOrderYes | null,
  adAed?: number): Promise<boolean> {
  const r = await store.get(client, "signup-order", order);
  if (!r.ok) return true;
  const { briefYes: _was, ...rest } = r.record;
  const w = await store.replace(client, "signup-order",
    yes ? { ...rest, briefYes: yes,
      ...(adAed ? { adYes: { aed: adAed, ...yes } } : {}) } : rest,
    r.version);
  return w.ok;
}
