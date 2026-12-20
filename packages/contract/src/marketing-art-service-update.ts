import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingWeek,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { marketingArtifact } from "./marketing-envelope";
import { MarketingServiceRoute } from "./marketing-product-service-order";

const Step = z.strictObject({
  what: text(1, 300),
  date: IsoDate,
});

const Ask = z.strictObject({
  item: text(1, 300),
  due: IsoDate,
});

const Waiting = z.strictObject({
  document: text(1, 120),
  by: z.enum(["client", "client-owner"]),
});

/** The body of an update on one standalone service. Counts only: no
 * cost, model or price is ever in an update. */
export const MarketingServiceUpdateBody = z.strictObject({
  route: MarketingServiceRoute,
  week: MarketingWeek,
  stage: text(1, 120),
  headline: marketingProse(600),
  done: marketingTable(Step, { min: 1 }),
  next: marketingTable(Step, { min: 1 }),
  neededFromClient: marketingTable(Ask),
  approvalsWaiting: marketingTable(Waiting),
  rounds: marketingSection({
    used: z.number().int().min(0).max(1),
    left: z.number().int().min(0).max(1),
  }),
  requestRoutingOpen: z.number().int().min(0).max(20),
}).superRefine((b, ctx) => {
  if (b.rounds.used + b.rounds.left !== 1) {
    ctx.addIssue({ code: "custom", path: ["rounds", "left"],
      message: "one round is sold: used and left make one" });
  }
});
export type MarketingServiceUpdateBody =
  z.infer<typeof MarketingServiceUpdateBody>;

/** The whole service update: frame and body. */
export const MarketingServiceUpdate =
  marketingArtifact("service-update", MarketingServiceUpdateBody);
export type MarketingServiceUpdate = z.infer<typeof MarketingServiceUpdate>;

/** Template heading -> body key. */
export const MARKETING_SERVICE_UPDATE_SECTIONS = {
  "Headline": "headline",
  "Done": "done",
  "Next": "next",
  "Needed from you": "neededFromClient",
  "Approvals waiting": "approvalsWaiting",
  "Rounds": "rounds",
  "New orders": "requestRoutingOpen",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_SERVICE_UPDATE_HEADER =
  ["route", "week", "stage"] as const;
