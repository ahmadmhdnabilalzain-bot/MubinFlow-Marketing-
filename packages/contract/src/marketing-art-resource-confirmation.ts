import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import { MarketingAgentId } from "./marketing-org";
import {
  MarketingMeasure,
  MarketingOwner,
  marketingOrNotApplicable,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Hours = MarketingMeasure.refine((m) => m.unit === "hours",
  { message: "hours are counted in hours" });
const Load = MarketingMeasure.refine((m) => m.unit === "percent",
  { message: "a load is a percent" });
const Dash = (v: unknown) =>
  typeof v === "object" && v !== null && "notApplicable" in v;

const PersonRow = z.strictObject({
  who: MarketingOwner,
  role: text(1, 120),
  availableHours: marketingOrNotApplicable(Hours),
  plannedHours: Hours,
  load: marketingOrNotApplicable(Load),
  decision: text(1, 200),
  decidedBy: MarketingOwner,
});

function checkPerson(r: z.infer<typeof PersonRow>, i: number,
  ctx: z.RefinementCtx) {
  const agent = MarketingAgentId.safeParse(r.who).success;
  for (const k of ["availableHours", "load"] as const) {
    if (Dash(r[k]) && !agent) {
      ctx.addIssue({ code: "custom", path: [i, k],
        message: "only an agent has elastic capacity" });
    }
  }
  const load = r.load;
  const over = !Dash(load) && (load as { value: number }).value > 80;
  if (over && r.decision.trim().toLowerCase() === "hold") {
    ctx.addIssue({ code: "custom", path: [i, "decision"],
      message: "a load above 80 per cent needs a decision other than hold" });
  }
}

const People = marketingTable(PersonRow, { min: 1 })
  .superRefine((rows, ctx) => {
    rows.forEach((r, i) => checkPerson(r, i, ctx));
  });

const Weekly = z.strictObject({
  role: MarketingOwner,
  month1: Hours,
  month2: Hours,
  month3: Hours,
});

const CostRow = z.strictObject({
  month: z.union([z.literal(1), z.literal(3)]),
  amount: Money,
  marginPercent: Load,
});

const HoursSection = marketingSection({
  scopeSummary: marketingProse(800),
  weekly: marketingTable(Weekly, { min: 1 }),
  overrunRatio: MarketingMeasure.refine((m) => m.unit === "ratio",
    { message: "the overrun is a ratio" }),
  overrunSource: text(1, 200),
  costToServe: marketingTable(CostRow, { min: 2, max: 2 }),
  retainerMonthly: Money,
});

const Seat = z.strictObject({
  tool: text(1, 120),
  need: text(1, 120),
  owner: MarketingAgentId,
  seat: z.enum(["held", "requested", "excluded"]),
});

const Terms = z.strictObject({
  tool: text(1, 120),
  costMonthly: marketingOrNotApplicable(Money),
  dataClasses: text(1, 200),
  region: text(1, 80),
  renews: marketingOrNotApplicable(IsoDate),
});

const Owners = z.strictObject({
  asset: text(1, 120),
  owner: MarketingOwner,
  secondAdmin: MarketingOwner,
});

const Grant = z.strictObject({
  asset: text(1, 120),
  who: MarketingOwner,
  holder: z.enum(["agent", "staff", "freelancer", "client"]),
  role: text(1, 120),
  granted: IsoDate,
  expiry: marketingOrNotApplicable(IsoDate),
});

const Tools = marketingSection({
  seats: marketingTable(Seat, { min: 1 }),
  terms: marketingTable(Terms, { min: 1 }),
  accessOwners: marketingTable(Owners, { min: 1 }),
  accessGrants: marketingTable(Grant, { min: 1 }),
}).superRefine((t, ctx) => {
  t.accessGrants.forEach((g, i) => {
    const freelancer = g.holder === "freelancer";
    if (freelancer === Dash(g.expiry)) {
      ctx.addIssue({ code: "custom", path: ["accessGrants", i, "expiry"],
        message: freelancer ? "a freelancer's access has an expiry date"
          : "only a freelancer's access has an expiry date" });
    }
  });
  t.terms.forEach((r, i) => {
    const seat = t.seats.find((s) => s.tool === r.tool);
    const excluded = seat?.seat === "excluded";
    for (const k of ["costMonthly", "renews"] as const) {
      if (Dash(r[k]) && !excluded) {
        ctx.addIssue({ code: "custom", path: ["terms", i, k],
          message: "a dash is for a tool marked excluded only" });
      }
    }
  });
});

const StartDate = marketingSection({
  date: IsoDate,
  allTrueFrom: IsoDate,
  approvalWorkingDays: z.number().int().min(0),
  firstClientReview: IsoDate,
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
