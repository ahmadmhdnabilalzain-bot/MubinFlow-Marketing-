// Change-order pricing (LEDGER 4ea, 4ml). The price of a change order
// is open: the owner's. It is never worked out from cost; the caller
// gives it in fils and a missing or zero price is refused `no-price`.
// Our API cost is still worked out, to show the margin and flag a cost
// above half the price. Removed pieces are credited at the price they
// were quoted, never beyond the price: the result is an amount owed,
// never money paid back (LEDGER 4no).
import type { MarketingRate } from "@payroll/contract";
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingSignedMoney } from "./plan-size";
import {
  MARKETING_NO_PRICE_TEXT, marketingPiecesCost,
} from "./proposal-price";
import type {
  MarketingProposalCode, MarketingProposalPiece,
} from "./proposal-price";

type Refused = MarketingRefusal<MarketingProposalCode | "bad-credit">;

export type MarketingChangeOrderInput = {
  rate: MarketingRate;
  /** The owner's price of the added work, in whole fils. */
  priceFils: number;
  /** Our API cost of the added work: shown, never the price. */
  pieces?: readonly MarketingProposalPiece[];
  /** Fils credited for pieces taken out, at their quoted price. */
  creditFils?: number;
};

/** Price a change order: the owner's price less credits, with the cost
 * and the margin shown. */
export function marketingChangeOrderPrice(i: MarketingChangeOrderInput):
  { ok: true; addedFils: number; creditFils: number; netFils: number;
    net: string; costFils: number; marginFils: number; flag: boolean }
  | Refused {
  const credit = i.creditFils ?? 0;
  if (!Number.isSafeInteger(credit) || credit < 0) {
    return marketingRefuse("bad-credit",
      "A credit must be a whole number of fils.");
  }
  const added = i.priceFils;
  if (typeof added !== "number" || !Number.isSafeInteger(added)
    || added <= 0) {
    return marketingRefuse("no-price",
      `A change order: ${MARKETING_NO_PRICE_TEXT}.`);
  }
  const cost = marketingPiecesCost(i.pieces ?? [], i.rate);
  if (!cost.ok) return cost;
  if (credit > added) {
    return marketingRefuse("bad-credit",
      "A change order never pays money back: the credit is not above "
      + "the price (LEDGER 4no).");
  }
  const netFils = added - credit;
  return { ok: true, addedFils: added, creditFils: credit, netFils,
    net: marketingSignedMoney(netFils)!, costFils: cost.fils,
    marginFils: added - cost.fils, flag: cost.fils * 2 > added };
}
