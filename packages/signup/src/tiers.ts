// No tier is on offer: the owner sells services by the price table.
// What is left writes a tier's service prices for a period through the
// records unit (one record for each client, period and service); the
// order's service lines are read back from those records.
import {
  marketingServicePrices, marketingWriteServicePrice,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import type { TierLines, TierService } from "./order";

export interface Tiers {
  /** The tiers on offer to a client: none. */
  of(client: string): Promise<TierLines[]>;
  /** Writes the tier's service prices for the period (its key) and
   * answers the service lines as the records hold them. */
  prices(client: string, period: string, t: TierLines):
  Promise<TierService[] | null>;
}

export function storeTiers(store: MarketingStore, now: () => Date):
Tiers {
  return {
    of: async () => [],
    async prices(client, period, t) {
      for (const s of t.services) {
        const w = await marketingWriteServicePrice(store, { client,
          period, service: s.service, priceForPeriod: s.priceForPeriod,
          tier: t.tier, writtenAt: now().toISOString() });
        if (!w.ok) return null;
      }
      const held = await marketingServicePrices(store, client, period);
      return t.services.flatMap((s) => {
        const p = held.find((x) => x.service === s.service);
        return p ? [{ ...s, priceForPeriod: p.priceForPeriod }] : [];
      });
    },
  };
}
