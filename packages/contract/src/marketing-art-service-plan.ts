import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingPerson,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MARKETING_REVISION_ROUNDS } from "./marketing-product-job";

// The routes sold alone; the marketing route has its project plan.
import { MarketingServiceRoute } from "./marketing-product-service-order";
import { MarketingLangCode } from "./marketing-order-languages";

const Deliverable = z.strictObject({
  kind: text(1, 120),
  count: z.number().int().min(1),
  note: text(1, 300),
});

const Milestone = z.strictObject({
  milestone: text(1, 200),
  date: IsoDate,
});

const Approval = z.strictObject({
  document: text(1, 120),
  by: z.enum(["client", "client-owner"]),
  what: text(1, 300),
});

/** What the client pays direct and never through the agency. */
const Apart = z.strictObject({
  item: text(1, 160),
  paidBy: z.literal("client"),
  note: text(1, 300),
  /** The client's monthly ad-spend figure, given at intake (LEDGER
   * 4hn). The agency never spends above it. */
  monthly: Money.optional(),
});
const AD_SPEND = /\b(ad|ads|advertising|boost\w*)\b.*\bspend\b|\bad spend\b/i;

const Scope = marketingSection({
  // bound: standard: the client's chosen languages (4rk, 5bf)
  languages: z.array(MarketingLangCode).min(1).max(10),
  deliverables: marketingTable(Deliverable, { min: 1 }),
  roundsSold: z.literal(MARKETING_REVISION_ROUNDS),
  exclusions: marketingProse(1200),
});

const Price = marketingSection({
  amount: Money,
  currency: z.literal("AED"),
  sheetDate: IsoDate,
  paidInFull: z.literal(true),
  termsShownOn: IsoDate,
});

/** The body of a plan for one standalone service. */
export const MarketingServicePlanBody = z.strictObject({
  route: MarketingServiceRoute,
  contact: MarketingPerson,
  scope: Scope,
  milestones: marketingTable(Milestone, { min: 2 }),
  approvals: marketingTable(Approval, { min: 1 }),
  price: Price,
  apartLines: marketingTable(Apart),
  hostType: text(1, 120).optional(),
}).superRefine((b, ctx) => {
  if ((b.route === "website") !== (b.hostType !== undefined)) {
    ctx.addIssue({ code: "custom", path: ["hostType"],
      message: "a website plan names the host type; no other plan does" });
  }
  if (b.price.sheetDate > b.price.termsShownOn) {
    ctx.addIssue({ code: "custom", path: ["price", "termsShownOn"],
      message: "the terms are shown on or after the sheet date" });
  }
  b.apartLines.forEach((a, i) => {
    if (AD_SPEND.test(a.item) && a.monthly === undefined) {
      ctx.addIssue({ code: "custom", path: ["apartLines", i, "monthly"],
        message: "an ad-spend line carries the client's monthly figure" });
    }
  });
  b.milestones.forEach((m, i) => {
    const before = i > 0 && (b.milestones[i - 1] as { date: string }).date
      > m.date;
    if (before) {
      ctx.addIssue({ code: "custom", path: ["milestones", i, "date"],
        message: "milestones are in date order" });
    }
  });
});
export type MarketingServicePlanBody =
  z.infer<typeof MarketingServicePlanBody>;

/** The whole service plan: frame and body. */
export const MarketingServicePlan =
  marketingArtifact("service-plan", MarketingServicePlanBody);
export type MarketingServicePlan = z.infer<typeof MarketingServicePlan>;

/** Template heading -> body key. */
export const MARKETING_SERVICE_PLAN_SECTIONS = {
  "Scope": "scope",
  "Milestones": "milestones",
  "Approvals": "approvals",
  "Price": "price",
  "Paid by the client": "apartLines",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SERVICE_PLAN_HEADER =
  ["route", "contact", "hostType"] as const;
