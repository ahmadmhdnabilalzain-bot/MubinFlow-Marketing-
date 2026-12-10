// Change-order pricing. Added work is priced as a new package would be
// (API cost times five, one generation per piece, resizes at their own
// price); removed pieces are credited at the price they were quoted.
// The result is the signed amount the client owes or is credited.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingSignedMoney } from "./plan-size";
import { marketingProposalPrice } from "./proposal-price";
import type {
  MarketingProposalInput, MarketingProposalCode,
} from "./proposal-price";

type Refused = MarketingRefusal<MarketingProposalCode | "bad-credit">;

export type MarketingChangeOrderInput = MarketingProposalInput & {
  /** Fils credited for pieces taken out, at their quoted price. */
  creditFils?: number;
};

/** Price a change order: added work minus credits. */
export function marketingChangeOrderPrice(i: MarketingChangeOrderInput):
  { ok: true; addedFils: number; creditFils: number; netFils: number;
    net: string; costFils: number } | Refused {
  const credit = i.creditFils ?? 0;
  if (!Number.isSafeInteger(credit) || credit < 0) {
    return marketingRefuse("bad-credit",
      "A credit must be a whole number of fils.");
  }
  const added = marketingProposalPrice(i);
  if (!added.ok) return added;
  const netFils = added.totalFils - credit;
  return { ok: true, addedFils: added.totalFils, creditFils: credit,
    netFils, net: marketingSignedMoney(netFils)!,
    costFils: added.costFils };
}
