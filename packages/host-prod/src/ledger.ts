// One ledger service for every connector. What each idempotency key
// has done lives in the Store (the collection `connector-ledger`), and
// a key is taken by one conditional write, so a connector acts once
// however many processes share the Store.
import {
  marketingStoreLedger, type MarketingStoreOps,
} from "@payroll/marketing/marketing";

/** What a platform connector calls its ledger: `get`, `put`, `claim`.
 * The connectors name their own entry types; they are one shape. */
export type PlatformLedger = {
  get(client: string, key: string): Promise<any>;
  put(client: string, key: string, e: any): Promise<void>;
  claim(client: string, key: string, e: any, now: number):
  Promise<{ mine: boolean; entry: any }>;
};

/** The ledgers of a host, over its Store. */
export function ledgerService(store: MarketingStoreOps,
  now: () => string) {
  const l = marketingStoreLedger(store, now);
  return {
    /** For Meta, TikTok, YouTube, Google Business Profile, LinkedIn,
     * Snapchat and X: `claim` is one conditional write. */
    connector: (): PlatformLedger => ({ get: l.get, put: l.put,
      claim: l.lease }),
  };
}
