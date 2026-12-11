// Discount calculator. The margin is price minus our cost, over price.
// The floor is set by the owner and passed in; none is invented here.
// A discount that would take the margin under the floor is refused, and
// the refusal names the most that could be given.
import { marketingRefuse } from "./common";
import type { MarketingRefusal } from "./common";
import { marketingFilsToMoney } from "./plan-size";

export const MARKETING_DISCOUNT_CODES = [
  "bad-amount", "bad-floor", "under-floor",
] as const;
export type MarketingDiscountCode =
  (typeof MARKETING_DISCOUNT_CODES)[number];
type Refused = MarketingRefusal<MarketingDiscountCode>
  & { maxDiscountFils?: number };

const whole = (n: number) => Number.isSafeInteger(n) && n >= 0;

/** Margin in basis points of a price over a cost; 0 when no price. */
export const marketingMarginBps = (priceFils: number, costFils: number):
  number => priceFils <= 0 ? 0
  : Math.floor(((priceFils - costFils) * 10_000) / priceFils);

/** The most that can come off a price and still meet the floor: the
 * price may fall to cost / (1 - floor). Rounded so the floor holds. */
export function marketingMaxDiscountFils(priceFils: number,
  costFils: number, floorBps: number): number {
  const lowest = Math.ceil((costFils * 10_000) / (10_000 - floorBps));
  return Math.max(0, priceFils - lowest);
}

export type MarketingDiscountInput = {
  priceFils: number; costFils: number; discountFils: number;
  /** The owner's margin floor in basis points, 0 to 9999. */
  floorBps: number;
};

/** Apply a discount, or refuse it when the margin would fall under the
 * floor. A price already under the floor allows no discount. */
export function marketingApplyDiscount(i: MarketingDiscountInput):
  { ok: true; newPriceFils: number; newPrice: string; marginBps: number }
  | Refused {
  if (![i.priceFils, i.costFils, i.discountFils].every(whole)
    || i.discountFils > i.priceFils) {
    return marketingRefuse("bad-amount",
      "Price, cost and discount must be whole fils, discount within price.");
  }
  if (!Number.isInteger(i.floorBps) || i.floorBps < 0
    || i.floorBps > 9_999) {
    return marketingRefuse("bad-floor",
      "The margin floor must be set, from 0 to 9999 basis points.");
  }
  const newPriceFils = i.priceFils - i.discountFils;
  const marginBps = marketingMarginBps(newPriceFils, i.costFils);
  if (newPriceFils * (10_000 - i.floorBps) < i.costFils * 10_000) {
    const max = marketingMaxDiscountFils(i.priceFils, i.costFils,
      i.floorBps);
    return { ...marketingRefuse("under-floor", "This discount takes the "
      + `margin to ${(marginBps / 100).toFixed(2)}%, under the floor of `
      + `${(i.floorBps / 100).toFixed(2)}%. The most that keeps the floor `
      + `is ${marketingFilsToMoney(max)} AED.`), maxDiscountFils: max };
  }
  return { ok: true, newPriceFils, marginBps,
    newPrice: marketingFilsToMoney(newPriceFils)! };
}
