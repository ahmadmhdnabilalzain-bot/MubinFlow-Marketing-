import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingPerson,
  MarketingQuantity,
  marketingFigureValue,
  marketingKnown,
  marketingKnownAskedAssumed,
  marketingKnownAsked,
  marketingOptionalSection,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { marketingRequireProvisional } from "./marketing-assumed-figures";

const Ratio = z.number().min(0);

/** An amount in dirhams: given, assumed (with its basis) or not known
 * (with who gives it). Never an invented figure. */
const Amount = marketingKnownAskedAssumed(Money);
const Quantity = marketingKnownAskedAssumed(MarketingQuantity);
type Amt = z.infer<typeof Amount>;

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
  averageOrder: marketingKnownAsked(Money),
  vatAdjustment: MarketingPercent.optional(),
  contributionPerOrder: z.strictObject({
    amount: marketingKnownAsked(Money),
    arithmetic: marketingProse(1200),
  }),
  breakEvenRoas: Ratio,
  allowableCpa: Amount,
  newCustomerRoasFloor: Ratio,
  cushion: Ratio,
  goalInConversions: z.strictObject({
    perMonth: MarketingMeasure,
    arithmetic: marketingProse(1200),
  }),
  costCeiling: marketingKnownAsked(Money),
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

const Forecast = z.strictObject({ low: Amount, base: Amount, high: Amount });

const ChannelLine = z.strictObject({
  channel: text(1, 160),
  role: z.enum(["capture", "create", "convert", "retain"]),
  amount: Amount,
  share: MarketingPercent,
  evidence: marketingProse(900),
  target: Quantity,
  floor: Quantity,
  ceiling: Amount,
  forecast: Forecast,
  stopLoss: marketingProse(500),
  owner: MarketingOwner,
});

const cents = (m: string) => Math.round(Number(m) * 100);
/** Cents of an amount, or undefined when it is not known. */
const known = (a: Amt): number | undefined => {
  const v = marketingFigureValue<string>(a as never);
  return v === undefined ? undefined : cents(v);
};
/** The sum of amounts, or undefined when any of them is not known. */
function total(parts: readonly Amt[]): number | undefined {
  const c = parts.map(known);
  return c.some((x) => x === undefined) ? undefined
    : (c as number[]).reduce((s, x) => s + x, 0);
}
const differs = (a: number | undefined, b: number | undefined) =>
  a !== undefined && b !== undefined && a !== b;

function checkTotals(a: z.infer<typeof Allocation>, ctx: z.RefinementCtx) {
  const bad = (path: string[], message: string) =>
    ctx.addIssue({ code: "custom", path, message });
  const lines = total([...a.channelLines.map((l) => l.amount),
    a.testBudget.amount, a.reserve.amount, a.ownedChannels.spend]);
  if (differs(lines, known(a.envelope))) {
    bad(["envelope"], "the lines, tests and reserve add to the envelope");
  }
  if (differs(known(a.totalsCheck.linesTotal), lines)) {
    bad(["totalsCheck", "linesTotal"],
      "the stated total is the sum of the lines");
  }
  const planned = total(a.testBudget.plan.map((t) => t.amount));
  if (differs(planned, known(a.testBudget.amount))) {
    bad(["testBudget", "plan"],
      "the planned tests add to the test budget");
  }
  const shares = a.channelLines.reduce((s, l) => s + l.share, 0)
    + a.testBudget.share + a.reserve.share;
  if (Math.abs(shares - 100) > 0.15) {
    bad(["totalsCheck", "sharesTotal"],
      `the shares add to ${shares.toFixed(1)}, not 100`);
  }
  const parts = [...a.channelLines.map((l) => l.forecast),
    a.testBudget.forecast];
  (["low", "base", "high"] as const).forEach((k) => {
    const sum = total(parts.map((f) => f[k]));
    if (differs(sum, known(a.forecastTotals[k]))) {
      bad(["forecastTotals", k], `the ${k} forecasts add to ${
        (sum ?? 0) / 100}`);
    }
  });
  const deployed = known(a.envelope) === undefined
    || known(a.reserve.amount) === undefined ? undefined
    : (known(a.envelope) as number) - (known(a.reserve.amount) as number);
  if (differs(known(a.forecastTotals.deployed), deployed)) {
    bad(["forecastTotals", "deployed"],
      "deployed is the envelope less the reserve");
  }
}

const Allocation = marketingSection({
  envelope: marketingKnownAsked(Money),
  channelLines: marketingTable(ChannelLine, { min: 1 }),
  ownedChannels: z.strictObject({
    spend: Amount,
    pacing: marketingProse(600),
    fees: marketingKnown(Money),
  }),
  testBudget: z.strictObject({
    amount: Amount,
    share: MarketingPercent,
    plan: marketingTable(z.strictObject({
      test: text(1, 200),
      amount: Amount,
    }), { min: 1 }),
    forecast: Forecast,
    rule: marketingProse(500),
  }),
  reserve: z.strictObject({
    amount: Amount,
    share: MarketingPercent,
    movedBy: MarketingOwner,
  }),
  totalsCheck: z.strictObject({ linesTotal: Amount, sharesTotal: z.number() }),
  forecastTotals: z.strictObject({
    low: Amount,
    base: Amount,
    high: Amount,
    baseFirstOrderContribution: Amount,
    deployed: Amount,
  }),
});
const CheckedAllocation = Allocation.superRefine(checkTotals);

const PlatformLimit = z.strictObject({
  platform: text(1, 80),
  dailyBudget: Amount,
  overshootRule: text(1, 300),
  weeklyCap: marketingOrNotApplicable(Amount),
  monthlyCap: marketingOrNotApplicable(Amount),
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
    funding: Amount,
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
  marketingArtifact("budget-allocation", MarketingBudgetAllocationBody)
    .superRefine(marketingRequireProvisional);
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
