// Whether an order has begun on a machine of its own: that machine's run
// record names it. A paid order nothing has begun is told to our team.
import {
  marketingOrdersUnstarted, type MarketingStore,
} from "@payroll/marketing/marketing";
import type { ServiceRecords } from "./records";

/** Where each order machine keeps its run of one order. */
const RUNS = ["website-order", "social-order", "search-order",
  "logo-order", "ads-order"];

export const machineBegun = (records: ServiceRecords, client: string) =>
  async (order: string): Promise<boolean> => {
    for (const collection of RUNS) {
      if (await records.get(collection, `${client}/${order}`)
        !== undefined) return true;
    }
    return false;
  };

export const tellUnstarted = (store: MarketingStore,
  records: ServiceRecords, client: string, now: string) =>
  marketingOrdersUnstarted(store, client, now,
    machineBegun(records, client));
