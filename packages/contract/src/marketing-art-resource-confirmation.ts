import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Hours = MarketingMeasure.refine((m) => m.unit === "hours",
  { message: "hours are counted in hours" });
const Load = MarketingMeasure.refine((m) => m.unit === "percent",
  { message: "a load is a percent" });

const PersonRow = z.strictObject({
  who: text(1, 120),
  role: text(1, 120),
  availableHours: Hours,
  plannedHours: Hours,
  load: Load,
  decision: text(1, 200),
  decidedBy: MarketingOwner.optional(),
});

const People = marketingTable(PersonRow, { min: 1 })
  .superRefine((rows, ctx) => {
    rows.forEach((r, i) => {
      if (r.load.value > 80 && r.decidedBy === undefined) {
        ctx.addIssue({ code: "custom", path: [i, "decidedBy"],
          message: "a load above 80 per cent names who decides" });
      }
    });
  });

const Weekly = z.strictObject({
  role: text(1, 120),
  month1: Hours,
  month2: Hours,
  month3: Hours,
});

const HoursSection = marketingSection({
  scopeSummary: marketingProse(800),
  weekly: marketingTable(Weekly, { min: 1 }),
  overrunRatio: MarketingMeasure.refine((m) => m.unit === "ratio",
    { message: "the overrun is a ratio" }),
  overrunSource: text(1, 200),
  costToServe: marketingTable(z.strictObject({
    month: z.number().int().min(1).max(3),
    amount: Money,
  }), { min: 1 }),
  retainerMonthly: Money,
});

const Tool = z.strictObject({
  tool: text(1, 120),
  need: text(1, 120),
  owner: MarketingOwner,
  seat: text(1, 80),
  costMonthly: Money,
  dataClassesAndRegion: text(1, 120),
  renews: marketingKnown(IsoDate),
});

const Access = z.strictObject({
  asset: text(1, 120),
  owner: MarketingOwner,
  secondAdmin: MarketingOwner,
  role: text(1, 200),
  grantDate: marketingKnown(IsoDate),
  expiry: IsoDate.optional(),
});

const Tools = marketingSection({
  tools: marketingTable(Tool, { min: 1 }),
  access: marketingTable(Access, { min: 1 }),
});

const StartDate = marketingSection({
  date: IsoDate,
  approvalTimeDays: z.number().int().min(0),
  reason: marketingProse(800),
});

/** The body of a resource confirmation, one key per template section. */
export const MarketingResourceConfirmationBody = z.strictObject({
  people: People,
  hours: HoursSection,
  tools: Tools,
  startDate: StartDate,
});
export type MarketingResourceConfirmationBody =
  z.infer<typeof MarketingResourceConfirmationBody>;

/** The whole resource confirmation: frame and body. */
export const MarketingResourceConfirmation = marketingArtifact(
  "resource-confirmation", MarketingResourceConfirmationBody);
export type MarketingResourceConfirmation =
  z.infer<typeof MarketingResourceConfirmation>;

/** Template heading -> body key. */
export const MARKETING_RESOURCE_CONFIRMATION_SECTIONS = {
  "People": "people",
  "Hours": "hours",
  "Tools": "tools",
  "Start date": "startDate",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_RESOURCE_CONFIRMATION_HEADER = [] as const;
