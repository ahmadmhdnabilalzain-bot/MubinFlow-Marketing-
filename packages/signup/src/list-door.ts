// LEDGER 5dp, 5dq: the payment door's list. Every must of every ordered
// service has its line with the client's own yes, read where it stands
// now, so a line that opens again after the yes shuts the door at once.
import type { MarketingSignupService } from "@payroll/contract";
import {
  marketingListMissing, type MarketingStore,
} from "@payroll/marketing/marketing";
import type { TierLines } from "./order";

/** The services a tier sells, as the list knows them: its pieces are
 * the social content, boosting is paid social, the search line is the
 * search work. A line of any other kind leaves the tier unknown. */
export function tierServices(t: TierLines):
{ orderedServices?: MarketingSignupService[] } {
  const out = new Set<MarketingSignupService>();
  if (t.pieces.length) out.add("organic-social");
  if (Number(t.boosting) > 0) out.add("paid-social");
  for (const s of t.services) {
    if (s.service !== "search") return {};
    out.add("search-optimisation");
  }
  return out.size ? { orderedServices: [...out] } : {};
}

/** The services an order is for: the one it names, else those its tier
 * sells; empty where neither is on record. */
export const servicesOf = (o: { service?: string | undefined;
  orderedServices?: readonly string[] | undefined }): readonly string[] =>
  o.service ? [o.service] : o.orderedServices ?? [];

/** What the client still has to bring, in words; empty opens the door. */
export type ListMissing = (client: string, order: { id: string;
  service?: string | undefined },
  services: readonly MarketingSignupService[]) => Promise<string[]>;

export function storeListMissing(s: Pick<MarketingStore, "get">):
ListMissing {
  return async (client, order, services) => {
    // a job's order has its own list; a tier's reads the client's
    const id = order.service === undefined ? undefined : order.id;
    const all = await Promise.all(services.map((service) =>
      marketingListMissing(s, client, service, id)));
    return [...new Set(all.flat())];
  };
}
