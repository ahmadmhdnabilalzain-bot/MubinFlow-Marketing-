// A cost estimate from a rate table the caller holds. Meta's pages
// show the rate cards only as downloads (read 2026-12-07), so no
// figure is built in: the table carries its address and the day it
// was read, and one older than `maxAgeDays` makes the estimate refuse.
import { marketingOk, marketingRefuse } from "@payroll/marketing/marketing";
import type { Code } from "./api";

export type RateTable = {
  address: string; readOn: string; currency: string;
  /** Price of one delivered message, by category. */
  perMessage: { marketing: number; utility: number };
};

export function estimate(i: { rates: RateTable; today: string;
  maxAgeDays: number; marketing: number; utility: number }) {
  const age = (Date.parse(i.today) - Date.parse(i.rates.readOn))
    / 86_400_000;
  if (!i.rates.address || Number.isNaN(age) || age < 0
    || age > i.maxAgeDays) {
    return marketingRefuse<Code>("stale-estimate", "the rate table is "
      + "older than allowed or has no address and date; read the "
      + "current rate card again");
  }
  const total = i.marketing * i.rates.perMessage.marketing
    + i.utility * i.rates.perMessage.utility;
  return marketingOk({ currency: i.rates.currency, total,
    basis: `${i.rates.address}, read ${i.rates.readOn}` });
}
