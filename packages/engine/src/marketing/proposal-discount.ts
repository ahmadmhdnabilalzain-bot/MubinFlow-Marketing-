// Discount calculator. The owner's price rule (LEDGER 4bh, 4ml) is the
// fixed price table, in AED, with no discount, floor, fee review or
// retention offer. Every discount is refused. The margin stays here
// only as a measure, never as a price input.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsToMoney } from "./plan-size";

export const MARKETING_DISCOUNT_CODES = [
  "bad-amount", "bad-floor", "under-floor", "no-discount",
] as const;
export type MarketingDiscountCode =
  (typeof MARKETING_DISCOUNT_CODES)[number];
type Refused = MarketingRefusal<MarketingDiscountCode>
  & { maxDiscountFils?: number };

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** Margin in basis points of a price over a cost; 0 when no price.
 * A measure only: it never sets or limits a price. */
export const marketingMarginBps = (priceFils: number, costFils: number):
  number => priceFils <= 0 ? 0
  : Math.floor(((priceFils - costFils) * 10_000) / priceFils);

/** Always 0. No discount is given at any margin, so nothing may come
 * off a price. The arguments are kept so existing callers still work. */
export function marketingMaxDiscountFils(_priceFils?: number,
  _costFils?: number, _floorBps?: number): number {
  return 0;
}

export type MarketingDiscountInput = {
  priceFils: number; costFils: number; discountFils: number;
  /** Deprecated and ignored: there is no floor, because there is no
   * discount. Kept so existing callers still compile. */
  floorBps?: number;
};

/** Refuse every discount; return the price unchanged when none is
 * asked for. Bad amounts are still refused as before. */
export function marketingApplyDiscount(i: MarketingDiscountInput):
  { ok: true; newPriceFils: number; newPrice: string; marginBps: number }
  | Refused {
  if (![i.priceFils, i.costFils, i.discountFils].every(whole)
    || i.discountFils > i.priceFils) {
    return marketingRefuse("bad-amount",
      "Price, cost and discount must be whole fils, discount within price.");
  }
  if (i.discountFils > 0) {
    return marketingRefuse("no-discount", "The price is the owner's "
      + "fixed price; no discount is given. Offer a smaller package at "
      + "its own fixed price instead.");
  }
  return { ok: true, newPriceFils: i.priceFils,
    marginBps: marketingMarginBps(i.priceFils, i.costFils),
    newPrice: marketingFilsToMoney(i.priceFils)! };
}
