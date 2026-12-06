import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  MarketingPercent,
  MarketingQuantity,
  marketingKnown,
  marketingOptionalSection,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Ratio = z.number().min(0);

const ClientDecision = z.strictObject({
  question: text(1, 300),
  recommendation: text(1, 300),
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
  vatAdjustment: MarketingPercent.optional(),
  contributionPerOrder: z.strictObject({
    amount: Money,
    arithmetic: marketingProse(1200),
  }),
  breakEvenRoas: Ratio,
  allowableCpa: Money,
  newCustomerRoasFloor: Ratio,
  cushion: Ratio,
  goalCheck: z.strictObject({
    goalConversions: marketingKnown(MarketingMeasure),
    costCeiling: Money,
    budgetCanBuyIt: marketingProse(600),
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
  target: marketingKnown(MarketingQuantity),
  floor: MarketingQuantity,
  ceiling: Money,
  forecast: Forecast,
  stopLoss: marketingProse(500),
  owner: MarketingOwner,
});

const Allocation = marketingSection({
  envelope: Money,
  channelLines: marketingTable(ChannelLine, { min: 1 }),
  ownedChannels: marketingKnown(z.strictObject({
    spend: Money,
    pacingByWeek: marketingProse(600),
  })),
  testBudget: z.strictObject({
    amount: Money,
    share: MarketingPercent,
    promotionRule: marketingProse(500),
  }),
  reserve: z.strictObject({
    amount: Money,
    share: MarketingPercent,
    movedBy: MarketingOwner,
  }),
  totalsCheck: z.strictObject({ linesTotal: Money, sharesTotal: z.number() }),
}).superRefine((a, ctx) => {
  const cents = (m: string) => Math.round(Number(m) * 100);
  const owned = "spend" in a.ownedChannels ? a.ownedChannels.spend : "0.00";
  const lines = a.channelLines.reduce((s, l) => s + cents(l.amount), 0)
    + cents(a.testBudget.amount) + cents(a.reserve.amount) + cents(owned);
  if (lines !== cents(a.envelope)) {
    ctx.addIssue({ code: "custom", path: ["envelope"],
      message: "the lines, tests and reserve add to the envelope" });
  }
  if (cents(a.totalsCheck.linesTotal) !== lines) {
    ctx.addIssue({ code: "custom", path: ["totalsCheck", "linesTotal"],
      message: "the stated total is the sum of the lines" });
  }
  const shares = a.channelLines.reduce((s, l) => s + l.share, 0)
    + a.testBudget.share + a.reserve.share;
  if (Math.abs(shares - 100) > 0.15) {
    ctx.addIssue({ code: "custom", path: ["totalsCheck", "sharesTotal"],
      message: `the shares add to ${shares.toFixed(1)}, not 100` });
  }
});

const PlatformLimit = z.strictObject({
  platform: text(1, 80),
  dailyOvershootRule: text(1, 300),
  monthlyCap: text(1, 300),
  source: text(1, 40),
});

const Pacing = marketingSection({
  plan: marketingProse(1200),
  platformLimits: marketingTable(PlatformLimit, { min: 1 }),
  checkpoints: z.strictObject({
    dates: z.array(IsoDate).min(1),
    lowRatio: Ratio,
    highRatio: Ratio,
    action: text(1, 300),
  }),
});

const Counting = marketingSection({
  conversionPerChannel: marketingProse(800),
  attributionSettings: marketingProse(800),
  reconciliation: z.strictObject({
    businessSource: text(1, 200),
    tolerance: Ratio,
  }),
});

const CalendarDate = z.strictObject({
  event: text(1, 160),
  date: IsoDate,
  status: z.enum(["forecast", "confirmed"]),
});

const Seasonal = marketingSection({
  calendar: marketingTable(CalendarDate, { min: 1 }),
  capacity: marketingOptionalSection({ throttleRule: marketingProse(800) }),
});

/** The body of the budget allocation, one key per template section. */
export const MarketingBudgetAllocationBody = z.strictObject({
  verdictAsk: VerdictAsk,
  unitEconomics: UnitEconomics,
  allocation: Allocation,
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
