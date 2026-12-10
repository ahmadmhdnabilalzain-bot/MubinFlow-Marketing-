// Budget to results, as a range and never one number. The client's
// own history gives a low, middle and high figure for each rate; the
// forecast takes the worst corner for "low" (dearest clicks, weakest
// conversion) and the best for "high". That is the widest honest
// spread of the figures given, not a probability interval, and it is
// said so in the answer.
import { z } from "zod";
import {
  am2, amNonNegative, amPositive, amRange, amRead, amRefuse,
} from "./admath-input";
import type { MarketingAdMathRefusal } from "./admath-input";

const Rate = z.strictObject({
  low: z.number().gt(0).lte(1), mid: z.number().gt(0).lte(1),
  high: z.number().gt(0).lte(1),
}).refine((r) => r.low <= r.mid && r.mid <= r.high,
{ message: "low, mid and high are in order, low the smallest" });

const Input = z.strictObject({
  budget: amPositive,
  /** Cost per click and the share of clicks that give a result. */
  costPerClick: amRange.optional(),
  clickToResult: Rate.optional(),
  /** Or the cost per result, straight from history. */
  costPerResult: amRange.optional(),
  valuePerResult: amNonNegative.optional(),
}).superRefine((v, ctx) => {
  const clicks = v.costPerClick !== undefined
    || v.clickToResult !== undefined;
  if (clicks && (v.costPerClick === undefined
    || v.clickToResult === undefined)) {
    ctx.addIssue({ code: "custom", path: ["clickToResult"],
      message: "cost per click and click-to-result go together" });
  }
  if (clicks === (v.costPerResult !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["costPerResult"],
      message: "give the clicks and their rate, or the cost per "
        + "result: one way, not both and not neither" });
  }
});
/** What a forecast is worked from. */
export type MarketingForecastInput = z.input<typeof Input>;

/** A figure at three levels. */
export type MarketingSpread = { low: number; mid: number; high: number };

/** The forecast: results and, where a value is given, revenue and ROAS. */
export type MarketingForecast = {
  ok: true; results: MarketingSpread; revenue?: MarketingSpread;
  roas?: MarketingSpread; workings: string[]; note: string;
};

const NOTE = "The low and high are the worst and best corners of the "
  + "figures given, not a chance: results can fall outside them.";

type Corner = { low: number; mid: number; high: number };

function resultsOf(i: z.infer<typeof Input>): MarketingSpread {
  const b = i.budget;
  if (i.costPerResult) {
    const c = i.costPerResult;
    return { low: b / c.high, mid: b / c.mid, high: b / c.low };
  }
  const k = i.costPerClick as Corner;
  const r = i.clickToResult as Corner;
  return { low: b / k.high * r.low, mid: b / k.mid * r.mid,
    high: b / k.low * r.high };
}

/** Results (and revenue and ROAS) a budget may bring, with a range. */
export function marketingForecast(input: unknown):
  MarketingForecast | MarketingAdMathRefusal {
  const r = amRead(Input, input);
  if (!r.ok) return r;
  const i = r.data;
  const results = resultsOf(i);
  const out: MarketingForecast = { ok: true, results, note: NOTE,
    workings: [`results = budget ${am2(i.budget)} / cost per result: `
      + `${am2(results.low)} to ${am2(results.high)}, middle `
      + am2(results.mid)] };
  if (i.valuePerResult !== undefined) {
    const v = i.valuePerResult;
    out.revenue = { low: results.low * v, mid: results.mid * v,
      high: results.high * v };
    out.roas = { low: out.revenue.low / i.budget,
      mid: out.revenue.mid / i.budget, high: out.revenue.high / i.budget };
    out.workings.push(`revenue = results x ${am2(v)}; ROAS = revenue / `
      + `${am2(i.budget)}`);
  }
  if (results.low < 1) {
    return amRefuse("cannot-compute", "the low end is under one result: "
      + "the budget is too small to forecast from these figures");
  }
  return out;
}
