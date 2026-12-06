// Finance: a charge or a spend, recorded in the client's books. The
// off form accepts the call, does nothing and says so.
import type {
  MarketingCharge, MarketingSpendEntry,
} from "@payroll/contract";
import type { MarketingAnswer } from "./common";

/** Why Finance refused. */
export type MarketingFinanceCode = "invalid-input" | "client-mismatch";

/** What to record. */
export type MarketingBookEntry =
  | { kind: "charge"; charge: MarketingCharge }
  | { kind: "spend"; spend: MarketingSpendEntry };

/** The books. */
export interface MarketingFinance {
  /** Records one entry; says whether anything was kept. */
  record(client: string, entry: MarketingBookEntry): Promise<
    MarketingAnswer<{ kept: boolean; note: string }, MarketingFinanceCode>>;
}
