import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** The selling price is the cost total times five (owner, LEDGER 4ch),
 * rounded up to AED 10, with no minimum. */
export const MARKETING_COST_MULTIPLE = 5;
const ROUND_FILS = 1000;

const fils = (m: string) => Number(m.replace(".", ""));

const Line = z.strictObject({
  line: text(1, 160),
  count: z.number().int().min(1).max(1_000_000),
  unitPrice: Money,
  cost: Money,
  rateDate: IsoDate,
  source: text(1, 300),
});

const Apart = z.strictObject({
  item: text(1, 160),
  amount: Money,
});

const Totals = marketingSection({
  costTotal: Money,
  price: Money,
});

/** The body of a cost model, one key per template section. */
export const MarketingCostModelBody = z.strictObject({
  package: marketingProse(1200),
  lines: marketingTable(Line, { min: 1 }),
  totals: Totals,
  apart: marketingTable(Apart, { min: 1 }),
}).superRefine((b, ctx) => {
  b.lines.forEach((l, i) => {
    if (fils(l.unitPrice) * l.count !== fils(l.cost)) {
      ctx.addIssue({ code: "custom", path: ["lines", i, "cost"],
        message: "the cost is the count times the unit price" });
    }
  });
  const sum = b.lines.reduce((n, l) => n + fils(l.cost), 0);
  if (sum !== fils(b.totals.costTotal)) {
    ctx.addIssue({ code: "custom", path: ["totals", "costTotal"],
      message: "the total is the sum of the lines" });
  }
  const want = Math.ceil(fils(b.totals.costTotal) * MARKETING_COST_MULTIPLE
    / ROUND_FILS) * ROUND_FILS;
  if (fils(b.totals.price) !== want) {
    ctx.addIssue({ code: "custom", path: ["totals", "price"],
      message: "the price is the total times five, rounded up to AED 10" });
  }
});
export type MarketingCostModelBody = z.infer<typeof MarketingCostModelBody>;

/** The whole cost model: frame and body. */
export const MarketingCostModel =
  marketingArtifact("cost-model", MarketingCostModelBody);
export type MarketingCostModel = z.infer<typeof MarketingCostModel>;

/** Template heading -> body key. */
export const MARKETING_COST_MODEL_SECTIONS = {
  "The package": "package",
  "Cost lines": "lines",
  "Total and price": "totals",
  "Listed apart": "apart",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COST_MODEL_HEADER = [] as const;
