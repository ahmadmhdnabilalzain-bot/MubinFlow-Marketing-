import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Ratio = z.number().min(0);

const ClientDecision = z.strictObject({
  question: text(1, 300),
  recommendation: text(1, 300),
  decidedBy: MarketingPerson,
  deadline: IsoDate,
});

const VerdictAsk = marketingSection({
  summary: marketingProse(1500),
  decisions: z.union([
    marketingTable(ClientDecision, { min: 1 }),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
});

const UnitEconomics = marketingSection({
  priceBasis: z.enum(["ex-vat", "inclusive"]),
  averageOrder: Money,
  vatAdjustment: MarketingPercent.optional(),
  contributionPerOrder: z.strictObject({
    amount: Money,
    arithmetic: marketingProse(1200),
  }),
  breakEvenRoas: Ratio,
  allowableCpa: Money,
  newCustomerRoasFloor: Ratio,
  cushion: Ratio,
  goalInConversions: z.strictObject({
    perMonth: MarketingMeasure,
    arithmetic: marketingProse(1200),
  }),
  costCeiling: Money,
  canTheBudgetBuyIt: z.strictObject({
    budgetBuys: MarketingMeasure,
    restComesFrom: marketingProse(800),
  }),
}).superRefine((s, ctx) => {
  if (s.priceBasis === "inclusive" && s.vatAdjustment === undefined) {
    ctx.addIssue({ code: "custom", path: ["vatAdjustment"],
      message: "an inclusive price basis states the adjustment" });
  }
  if (s.priceBasis === "ex-vat" && s.vatAdjustment !== undefined) {
    ctx.addIssue({ code: "custom", path: ["vatAdjustment"],
      message: "an ex-VAT price basis has no adjustment" });
  }
});

const Forecast = z.strictObject({ low: Money, base: Money, high: Money });

const ChannelLine = z.strictObject({
  channel: text(1, 160),
  role: z.enum(["capture", "create", "convert", "retain"]),
  amount: Money,
  share: MarketingPercent,
  evidence: marketingProse(900),
  target: MarketingQuantity,
  floor: MarketingQuantity,
  ceiling: Money,
  forecast: Forecast,
  stopLoss: marketingProse(500),
  owner: MarketingOwner,
});

const cents = (m: string) => Math.round(Number(m) * 100);

function checkTotals(a: z.infer<typeof Allocation>, ctx: z.RefinementCtx) {
  const lines = a.channelLines.reduce((s, l) => s + cents(l.amount), 0)
    + cents(a.testBudget.amount) + cents(a.reserve.amount)
    + cents(a.ownedChannels.spend);
  if (lines !== cents(a.envelope)) {
    ctx.addIssue({ code: "custom", path: ["envelope"],
      message: "the lines, tests and reserve add to the envelope" });
  }
  if (cents(a.totalsCheck.linesTotal) !== lines) {
    ctx.addIssue({ code: "custom", path: ["totalsCheck", "linesTotal"],
      message: "the stated total is the sum of the lines" });
  }
  const planned = a.testBudget.plan.reduce((s, t) => s + cents(t.amount), 0);
  if (planned !== cents(a.testBudget.amount)) {
    ctx.addIssue({ code: "custom", path: ["testBudget", "plan"],
      message: "the planned tests add to the test budget" });
  }
  const shares = a.channelLines.reduce((s, l) => s + l.share, 0)
    + a.testBudget.share + a.reserve.share;
  if (Math.abs(shares - 100) > 0.15) {
    ctx.addIssue({ code: "custom", path: ["totalsCheck", "sharesTotal"],
      message: `the shares add to ${shares.toFixed(1)}, not 100` });
  }
  const parts = [...a.channelLines.map((l) => l.forecast),
    a.testBudget.forecast];
  (["low", "base", "high"] as const).forEach((k) => {
    const sum = parts.reduce((s, f) => s + cents(f[k]), 0);
    if (sum !== cents(a.forecastTotals[k])) {
      ctx.addIssue({ code: "custom", path: ["forecastTotals", k],
        message: `the ${k} forecasts add to ${sum / 100}` });
    }
  });
  if (cents(a.forecastTotals.deployed)
    !== cents(a.envelope) - cents(a.reserve.amount)) {
    ctx.addIssue({ code: "custom", path: ["forecastTotals", "deployed"],
      message: "deployed is the envelope less the reserve" });
  }
}

const Allocation = marketingSection({
  envelope: Money,
  channelLines: marketingTable(ChannelLine, { min: 1 }),
  ownedChannels: z.strictObject({
    spend: Money,
    pacing: marketingProse(600),
    fees: marketingKnown(Money),
  }),
  testBudget: z.strictObject({
    amount: Money,
    share: MarketingPercent,
    plan: marketingTable(z.strictObject({
      test: text(1, 200),
      amount: Money,
    }), { min: 1 }),
    forecast: Forecast,
    rule: marketingProse(500),
  }),
  reserve: z.strictObject({
    amount: Money,
    share: MarketingPercent,
    movedBy: MarketingOwner,
  }),
  totalsCheck: z.strictObject({ linesTotal: Money, sharesTotal: z.number() }),
  forecastTotals: z.strictObject({
    low: Money,
    base: Money,
    high: Money,
    baseFirstOrderContribution: Money,
    deployed: Money,
  }),
});
const CheckedAllocation = Allocation.superRefine(checkTotals);

const PlatformLimit = z.strictObject({
  platform: text(1, 80),
  dailyBudget: Money,
  overshootRule: text(1, 300),
  weeklyCap: marketingOrNotApplicable(Money),
  monthlyCap: marketingOrNotApplicable(Money),
  holdRule: marketingOrNotApplicable(z.strictObject({
    date: IsoDate,
    action: text(1, 300),
  })),
  source: text(1, 40),
});

const Checkpoint = z.strictObject({
  date: IsoDate,
  actionBelow: text(1, 400),
  actionAbove: text(1, 400),
});

const Pacing = marketingSection({
  plan: marketingProse(1200),
  platformLimits: marketingTable(PlatformLimit, { min: 1 }),
  checkpoints: marketingTable(Checkpoint, { min: 1 }),
  lowRatio: Ratio,
  highRatio: Ratio,
});

const Counting = marketingSection({
  conversionPerChannel: marketingProse(800),
  attributionSettings: marketingProse(800),
  reconciliation: z.strictObject({
    businessSource: text(1, 200),
    tolerance: Ratio,
    latestRatio: Ratio,
    checkWhenAbove: marketingProse(600),
  }),
});

const CalendarWindow = z.strictObject({
  window: text(1, 160),
  earliest: IsoDate,
  latest: IsoDate,
  status: z.enum(["forecast", "confirmed"]),
}).superRefine((w, ctx) => {
  if (w.latest < w.earliest) {
    ctx.addIssue({ code: "custom", path: ["latest"],
      message: "the latest date is not before the earliest" });
  }
});

const Seasonal = marketingSection({
  calendar: marketingTable(CalendarWindow, { min: 1 }),
  seasonalLift: marketingOrNotApplicable(z.strictObject({
    percent: MarketingPercent,
    days: z.number().int().min(1),
    funding: Money,
  })),
  capacity: marketingOptionalSection({ throttleRule: marketingProse(800) }),
});

/** The body of the budget allocation, one key per template section. */
export const MarketingBudgetAllocationBody = z.strictObject({
  verdictAsk: VerdictAsk,
  unitEconomics: UnitEconomics,
  allocation: CheckedAllocation,
  pacing: Pacing,
  measurementCounting: Counting,
  seasonalCapacity: Seasonal,
});
export type MarketingBudgetAllocationBody =
  z.infer<typeof MarketingBudgetAllocationBody>;

/** The whole budget allocation: frame and body. */
export const MarketingBudgetAllocation =
  marketingArtifact("budget-allocation", MarketingBudgetAllocationBody);
export type MarketingBudgetAllocation =
  z.infer<typeof MarketingBudgetAllocation>;

/** Template heading -> body key. */
export const MARKETING_BUDGET_ALLOCATION_SECTIONS = {
  "Verdict and ask": "verdictAsk",
  "Unit economics": "unitEconomics",
  "Allocation": "allocation",
  "Pacing": "pacing",
  "Measurement and counting": "measurementCounting",
  "Seasonal and capacity notes": "seasonalCapacity",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_BUDGET_ALLOCATION_HEADER = [] as const;
