// The ads order form's record (CAM-03), kept in the host's database
// area `ads-form`: one record for each order, whatever the number of
// times the client saves the form before payment. The record holds the
// client's own ad budget apart from our fee, and no price (4ro).
import {
  MarketingAdsForm, parseMarketingAdsForm,
  type MarketingAdsForm as AdsForm,
} from "@payroll/contract";
import type { SqlRunner } from "@payroll/marketing-host-pg";
import { pgKeyValue } from "./kv";

export type AdsFormSaved = { ok: true; record: AdsForm }
| { ok: false; code: "invalid" | "not-yours"; why: string };

export type AdsFormStore = {
  /** Checks the fields and keeps them as the order's one record. */
  save(client: string, order: string, fields: unknown):
  Promise<AdsFormSaved>;
  /** The order's record as kept, or `undefined`. */
  read(order: string): Promise<AdsForm | undefined>;
  /** The orders that have a record. */
  orders(): Promise<string[]>;
};

/** The store over the host's database and clock. */
export function adsFormStore(db: SqlRunner, now: () => string):
AdsFormStore {
  const kv = pgKeyValue(db, "ads-form", now);
  const read = async (order: string) => {
    const v = await kv.get(order);
    return v === undefined ? undefined
      : MarketingAdsForm.parse(JSON.parse(v));
  };
  return {
    read,
    orders: () => kv.keys(""),
    save: async (client, order, fields) => {
      const p = parseMarketingAdsForm(fields);
      if (!p.ok) return { ok: false, code: "invalid", why: p.why };
      const had = await read(order);
      // an order belongs to the client that opened it
      if (had && had.client !== client) return { ok: false,
        code: "not-yours", why: "this order is another client's" };
      const i = p.input;
      const record = MarketingAdsForm.parse({
        order, client, savedAt: now(), platforms: i.platforms,
        goal: i.goal, emirates: i.emirates, languages: i.languages,
        adBudget: { monthlyAed: i.monthlyAdBudgetAed,
          paidTo: "platforms" },
        package: { tier: i.tier, price: null } });
      await kv.put(order, JSON.stringify(record));
      return { ok: true, record };
    },
  };
}
