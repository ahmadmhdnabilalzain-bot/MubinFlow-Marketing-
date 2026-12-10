// Ad economics: what one result may cost before an ad loses money,
// and the return on ad spend that breaks even. The arithmetic is the
// pack's (skills/measurement/unit-economics.md, verified 2026-12-06):
// contribution per sale = price x margin; break-even ROAS = price /
// contribution = 1 / margin; a result (a lead) becomes a sale at the
// close rate, so break-even cost per result = contribution x close
// rate. Money is in one currency; the caller names it.
import { z } from "zod";
import {
  am2, amFraction, amNonNegative, amPositive, amRead, amRefuse,
} from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";

const Input = z.strictObject({
  /** What one sale brings in. */
  price: amPositive,
  /** The share of the price left after the cost of the sale. */
  margin: amFraction,
  /** The share of results that become sales; none: a result is a sale. */
  closeRate: amFraction.optional(),
  /** The profit wanted as a share of revenue, below the margin. */
  wantedProfit: z.number().gt(0).lt(1).optional(),
});
/** The facts break-even is worked from. */
export type MarketingBreakEvenInput = z.input<typeof Input>;

/** The break-even figures, with the workings in words. */
export type MarketingBreakEven = {
  ok: true;
  contributionPerSale: number;
  breakEvenCostPerSale: number;
  breakEvenCostPerResult: number;
  breakEvenRoas: number;
  resultsPerSale: number;
  target?: { costPerResult: number; roas: number };
  workings: string[];
};

/** Break-even cost per result and ROAS from price, margin and close
 * rate; with `wantedProfit`, the target that leaves it too. */
export function marketingBreakEven(input: unknown):
  MarketingBreakEven | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const { price, margin, closeRate, wantedProfit } = r.data;
  if (wantedProfit !== undefined && wantedProfit >= margin) {
    return amRefuse("cannot-compute", "the profit wanted is not below "
      + "the margin: no cost per result can leave it");
  }
  const contribution = price * margin;
  const rate = closeRate ?? 1;
  const out: MarketingBreakEven = { ok: true,
    contributionPerSale: contribution,
    breakEvenCostPerSale: contribution,
    breakEvenCostPerResult: contribution * rate,
    breakEvenRoas: price / contribution,
    resultsPerSale: 1 / rate,
    workings: [
      `contribution per sale = ${am2(price)} x ${am2(margin)} = `
        + am2(contribution),
      `break-even cost per result = ${am2(contribution)} x ${am2(rate)} `
        + `= ${am2(contribution * rate)}`,
      `break-even ROAS = ${am2(price)} / ${am2(contribution)} = `
        + am2(price / contribution),
    ] };
  if (wantedProfit !== undefined) addTarget(out, price, margin, rate,
    wantedProfit);
  return out;
}

function addTarget(out: MarketingBreakEven, price: number, margin: number,
  rate: number, wanted: number): void {
  const left = margin - wanted;
  out.target = { costPerResult: price * left * rate, roas: 1 / left };
  out.workings.push(`target ROAS = 1 / (${am2(margin)} - ${am2(wanted)})`
    + ` = ${am2(1 / left)}`, `target cost per result = ${am2(price)} x `
    + `${am2(left)} x ${am2(rate)} = ${am2(price * left * rate)}`);
}

const Result = z.strictObject({
  spend: amPositive, revenue: amNonNegative, margin: amFraction,
});

/** What a spend and the revenue it brought left: ROAS, the profit
 * after the cost of the sales and the spend, and the break-even. */
export function marketingAdProfit(input: unknown):
  { ok: true; roas: number; breakEvenRoas: number; profit: number;
    aboveBreakEven: boolean } | MarketingAdMathRefusal {
  const r = amRead(Result, input);
  if (!r.ok) return r;
  const { spend, revenue, margin } = r.data;
  const roas = revenue / spend;
  return { ok: true, roas, breakEvenRoas: 1 / margin,
    profit: revenue * margin - spend,
    aboveBreakEven: roas > 1 / margin };
}
