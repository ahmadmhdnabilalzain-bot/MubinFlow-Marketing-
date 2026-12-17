import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

/** A cost model never sets a price (owner, LEDGER 4ml). Each item sold
 * is priced from the owner's fixed table, which the host checks; the
 * model shows our cost, the margin, and a flag when an item's cost is
 * above half its price (4hj, 4ho). */
const fils = (m: string) => Number(m.replace(".", ""));
const SignedMoney = z.string().regex(/^-?\d{1,9}\.\d{2}$/);
const signed = (n: number) =>
  `${n < 0 ? "-" : ""}${Math.floor(Math.abs(n) / 100)}.${
    String(Math.abs(n) % 100).padStart(2, "0")}`;

const Line = z.strictObject({
  line: text(1, 160),
  /** The priced item this call is a cost of. */
  item: text(1, 60),
  count: z.number().int().min(1).max(1_000_000),
  unitPrice: Money,
  cost: Money,
  rateDate: IsoDate,
  source: text(1, 300),
});

/** One item sold: its id in the fixed table, how many, its price (the
 * table price times the count), our cost of it and the flag. */
const Priced = z.strictObject({
  item: text(1, 60),
  count: z.number().int().min(1).max(120),
  price: Money,
  cost: Money,
  costOverHalf: z.boolean(),
});

const Apart = z.strictObject({
  item: text(1, 160),
  amount: Money,
});

const Totals = marketingSection({
  costTotal: Money,
  price: Money,
  margin: SignedMoney,
});

/** The body of a cost model, one key per template section. */
export const MarketingCostModelBody = z.strictObject({
  package: marketingProse(1200),
  lines: marketingTable(Line, { min: 1 }),
  items: marketingTable(Priced, { min: 1 }),
  totals: Totals,
  apart: marketingTable(Apart, { min: 1 }),
}).superRefine((b, ctx) => {
  const bad = (path: (string | number)[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  b.lines.forEach((l, i) => {
    if (fils(l.unitPrice) * l.count !== fils(l.cost)) {
      bad(["lines", i, "cost"],
        "the cost is the count times the unit price");
    }
    if (!b.items.some((x) => x.item === l.item)) {
      bad(["lines", i, "item"], "a line costs an item that is sold");
    }
  });
  const sum = b.lines.reduce((n, l) => n + fils(l.cost), 0);
  if (sum !== fils(b.totals.costTotal)) {
    bad(["totals", "costTotal"], "the total is the sum of the lines");
  }
  b.items.forEach((x, i) => {
    const cost = b.lines.filter((l) => l.item === x.item)
      .reduce((n, l) => n + fils(l.cost), 0);
    if (cost !== fils(x.cost)) {
      bad(["items", i, "cost"], "an item's cost is the sum of its lines");
    }
    if (x.costOverHalf !== (cost * 2 > fils(x.price))) {
      bad(["items", i, "costOverHalf"],
        "the flag is set when the cost is above half the price");
    }
  });
  const price = b.items.reduce((n, x) => n + fils(x.price), 0);
  if (fils(b.totals.price) !== price) {
    bad(["totals", "price"], "the price is the sum of the items sold");
  }
  if (b.totals.margin !== signed(price - sum)) {
    bad(["totals", "margin"], "the margin is the price less the cost");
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
  "Priced items": "items",
  "Total and price": "totals",
  "Listed apart": "apart",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_COST_MODEL_HEADER = [] as const;
