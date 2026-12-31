// LEDGER 5dp, 5dq: the payment door's list. Every must of every ordered
// service has its line with the client's own yes, read where it stands
// now, so a line that opens again after the yes shuts the door at once.
import type { MarketingSignupService } from "@payroll/contract";
import {
  marketingListMissing, type MarketingStore,
} from "@payroll/marketing/marketing";

/** The service an order is for; empty where none is on record. */
export const servicesOf = (o: { service?: string | undefined }):
readonly string[] => o.service ? [o.service] : [];

/** What the client still has to bring, in words; empty opens the door. */
export type ListMissing = (client: string, order: { id: string;
  service?: string | undefined },
  services: readonly MarketingSignupService[]) => Promise<string[]>;

export function storeListMissing(s: Pick<MarketingStore, "get">):
ListMissing {
  return async (client, order, services) => {
    const id = order.id;
    const all = await Promise.all(services.map((service) =>
      marketingListMissing(s, client, service, id)));
    return [...new Set(all.flat())];
  };
}
