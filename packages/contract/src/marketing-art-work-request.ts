import { z } from "zod";
import { IsoDate, Money, text } from "./primitives";
import {
  MarketingCount,
  MarketingMeasure,
  MarketingOwner,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";

const Request = marketingSection({
  sender: MarketingPerson,
  date: IsoDate,
  channel: text(1, 80),
  words: marketingProse(2000),
});

const Purpose = marketingSection({
  wants: marketingProse(400),
  soThat: marketingProse(400),
  goalMetric: text(1, 200),
  target: marketingKnown(MarketingQuantity),
  baseline: marketingKnown(MarketingQuantity),
  judge: MarketingPerson,
});

const Deliverable = z.strictObject({
  name: text(1, 120),
  format: text(1, 80),
  size: text(1, 120),
  language: text(1, 80),
  quantity: MarketingCount,
});

const Ask = marketingSection({
  deliverables: marketingTable(Deliverable, { min: 1 }),
  audience: text(1, 200),
  message: text(1, 300),
  callToAction: text(1, 200),
  mandatories: z.array(text(1, 200)),
  exclusions: z.array(text(1, 200)),
});

const ScopeCheck = z.strictObject({
  result: z.enum(["in-scope", "in-scope-over-volume", "out-of-scope"]),
  scopeLine: marketingProse(500),
  source: text(1, 200),
  useByThisRequest: text(1, 200),
  requestRouting: text(1, 80), // an id, or "none" when in scope
}).superRefine((s, ctx) => {
  const none = s.requestRouting === "none";
  if (s.result === "out-of-scope" && none) {
    ctx.addIssue({ code: "custom", path: ["requestRouting"],
      message: "an out of scope request names its request-routing" });
  }
  if (s.result === "in-scope" && !none) {
    ctx.addIssue({ code: "custom", path: ["requestRouting"],
      message: "an in scope request has request-routing none" });
  }
});

const Review = z.strictObject({
  review: text(1, 120),
  leadTimeDays: z.number().int().min(0),
});

const Missing = z.strictObject({
  asset: text(1, 200),
  bringer: MarketingOwner,
  arrives: IsoDate,
});

const Constraints = marketingSection({
  deliveryDate: IsoDate,
  reviewDate: IsoDate,
  liveDate: IsoDate,
  hours: MarketingMeasure,
  mediaBudget: Money,
  assetsSupplied: z.array(text(1, 200)),
  assetsMissing: marketingTable(Missing),
  approver: MarketingPerson,
  delegate: MarketingPerson,
  regulatedReviews: z.union([
    marketingTable(Review),
    z.strictObject({ notApplicable: text(1, 300) }),
  ]),
});

const Assumption = z.strictObject({
  assumption: text(1, 300),
  state: z.enum(["confirmed", "not-confirmed"]),
  how: text(1, 300),
});

/** The body of a work request, one key per template section. */
export const MarketingWorkRequestBody = z.strictObject({
  request: Request,
  purpose: Purpose,
  ask: Ask,
  scopeCheck: ScopeCheck,
  constraints: Constraints,
  assumptions: marketingTable(Assumption),
});
export type MarketingWorkRequestBody =
  z.infer<typeof MarketingWorkRequestBody>;

/** The whole work request: frame and body. */
export const MarketingWorkRequest =
  marketingArtifact("work-request", MarketingWorkRequestBody);
export type MarketingWorkRequest = z.infer<typeof MarketingWorkRequest>;

/** Template heading -> body key. */
export const MARKETING_WORK_REQUEST_SECTIONS = {
  "Request": "request",
  "Purpose": "purpose",
  "Ask": "ask",
  "Scope check": "scopeCheck",
  "Constraints": "constraints",
  "Assumptions": "assumptions",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_WORK_REQUEST_HEADER = [] as const;
