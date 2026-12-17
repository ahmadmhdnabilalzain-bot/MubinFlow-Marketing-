// The tiers of a client are the rows of its latest agency
// recommendation. Choosing one writes the period's price of each
// service of the tier through the records unit (one record for each
// client, period and service); the order's service lines are read back
// from those records, so the order and the records cannot differ.
import {
  marketingServicePrices, marketingWriteServicePrice,
  type MarketingStore,
} from "@payroll/marketing/marketing";
import { tierLinesFrom, type TierLines, type TierService } from "./order";

export interface Tiers {
  /** The tiers on offer to a client, in the recommendation's order. */
  of(client: string): Promise<TierLines[]>;
  /** Writes the tier's service prices for the period (its key) and
   * answers the service lines as the records hold them. */
  prices(client: string, period: string, t: TierLines):
  Promise<TierService[] | null>;
}

const RECOMMENDATION = "agency-recommendation";

export function storeTiers(store: MarketingStore, now: () => Date):
Tiers {
  return {
    async of(client) {
      const l = await store.list(client, "document");
      if (!l.ok) return [];
      const docs = l.records.map((r) => r.record)
        .filter((d) => d.envelope.artifact === RECOMMENDATION)
        .sort((a, b) => b.envelope.version - a.envelope.version);
      const rows = (docs[0]?.body as { tiers?: unknown[] } | undefined)
        ?.tiers ?? [];
      return rows.flatMap((r) => tierLinesFrom(r) ?? []);
    },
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
