// The client's yes to the whole brief, kept on the order it was given
// for (LEDGER 5dw): the chat is one record per service, so a second order
// would drop the first one's yes. `null` takes it back (a reopen).
import type { MarketingIntakeChatState } from "@payroll/contract";
import type { MarketingStore } from "../ports";

export type MarketingOrderYes = { at: string; by: string; hash: string };

/** The platforms a form ticks; none when it lists none. */
export function marketingFormPlatforms(form: unknown):
  string[] | undefined {
  const rows = (form as { platforms?: unknown } | undefined)?.platforms;
  if (!Array.isArray(rows)) return undefined;
  return rows.map((p) => (p as { platform?: unknown })?.platform)
    .filter((p): p is string => typeof p === "string");
}

/** False only when the order is on file and the write was refused. A
 * chat with no order on file yet has nothing to mark. */
export async function marketingYesOnOrder(
  store: Pick<MarketingStore, "get" | "replace">, client: string,
  order: string, yes: MarketingOrderYes | null,
  form?: unknown, adAed?: number): Promise<boolean> {
  const r = await store.get(client, "signup-order", order);
  if (!r.ok) return true;
  const { briefYes: _was, ...rest } = r.record;
  const platforms = marketingFormPlatforms(form);
  const w = await store.replace(client, "signup-order",
    yes ? { ...rest, briefYes: { ...yes,
      ...(platforms ? { platforms } : {}) },
      ...(adAed ? { adYes: { aed: adAed, ...yes } } : {}) } : rest,
    r.version);
  return w.ok;
}

/** The chat open again: the answers stay, the confirmation, the review,
 * the signed copy and the yes go (a reopen, or the next order). */
export function marketingUnconfirmed(st: MarketingIntakeChatState) {
  const { confirmedAt: _c, review: _r, signedRef: _s, briefYes: _y,
    deliverables: list, ...rest } = st;
  return { ...rest, status: "open" as const, ready: false,
    ...(list ? { deliverables: { list: list.list,
      sha256: list.sha256 } } : {}) };
}
