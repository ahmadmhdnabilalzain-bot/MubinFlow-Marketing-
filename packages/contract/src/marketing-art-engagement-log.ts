import { z } from "zod";
import { text } from "./primitives";
import {
  MarketingClock,
  MarketingCount,
  MarketingGulfTime,
  MarketingMeasure,
  MarketingOwner,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import {
  MarketingEngagementHandler,
  MarketingLogId,
} from "./marketing-fields-b5";
import { marketingArtifact } from "./marketing-envelope";

const Handler = MarketingEngagementHandler;

const Minutes = MarketingMeasure.refine((m) => m.unit === "minutes",
  { message: "a time in minutes", path: ["unit"] });

const Item = z.strictObject({
  logId: MarketingLogId,
  received: MarketingGulfTime,
  platform: text(1, 40),
  type: text(1, 80),
  handler: Handler,
});

const Action = z.enum([
  "replied", "hidden", "deleted", "blocked", "reported", "escalated",
  "ignored",
]);

const Response = z.strictObject({
  logId: MarketingLogId,
  action: z.array(Action).min(1),
  ignoredReason: text(1, 200).optional(),
  firstResponse: Minutes,
  window: Minutes,
}).superRefine((row, ctx) => {
  if (row.action.includes("ignored") && row.ignoredReason === undefined) {
    ctx.addIssue({ code: "custom", path: ["ignoredReason"],
      message: "an ignored item gives its reason" });
  }
});

const Escalation = z.strictObject({
  logId: MarketingLogId,
  to: MarketingOwner,
  route: text(1, 120),
  time: MarketingClock,
  outcome: text(1, 200),
});

const Summary = marketingSection({
  total: MarketingCount,
  perType: marketingTable(z.strictObject({
    type: text(1, 80),
    count: MarketingCount,
  }), { min: 1 }),
  perHandler: marketingTable(z.strictObject({
    handler: Handler,
    count: MarketingCount,
  }), { min: 1 }),
  shareInsideWindow: MarketingMeasure,
  firstResponseMinutes: z.strictObject({
    median: Minutes,
    p90: Minutes,
  }),
  escalations: z.strictObject({
    number: MarketingCount,
    levels: z.array(z.number().int().min(1).max(4)),
    averageResolution: MarketingMeasure,
  }),
});

/** The body of the engagement log, one key per template section. */
export const MarketingEngagementLogBody = z.strictObject({
  itemsHandled: marketingTable(Item, { min: 1 }),
  actionsAndResponses: marketingTable(Response, { min: 1 }),
  escalations: marketingTable(Escalation),
  weeklySummary: Summary,
});
export type MarketingEngagementLogBody =
  z.infer<typeof MarketingEngagementLogBody>;

/** The whole engagement log: frame and body. */
export const MarketingEngagementLog = marketingArtifact(
  "engagement-log", MarketingEngagementLogBody,
).superRefine((doc, ctx) => {
  const { itemsHandled, actionsAndResponses, escalations } = doc.body;
  const items = new Set(itemsHandled.map((r) => r.logId));
  actionsAndResponses.forEach((r, i) => {
    if (!items.has(r.logId)) {
      ctx.addIssue({ code: "custom", message: "a handled item",
        path: ["body", "actionsAndResponses", i, "logId"] });
    }
  });
  const sent = new Set(actionsAndResponses
    .filter((r) => r.action.includes("escalated")).map((r) => r.logId));
  escalations.forEach((e, i) => {
    if (!sent.has(e.logId)) {
      ctx.addIssue({ code: "custom", path: ["body", "escalations", i, "logId"],
        message: "only an escalated item has an escalation row" });
    }
  });
});
export type MarketingEngagementLog = z.infer<typeof MarketingEngagementLog>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_ENGAGEMENT_LOG_SECTIONS = {
  "Items handled": "itemsHandled",
  "Actions and responses": "actionsAndResponses",
  "Escalations": "escalations",
  "Weekly summary": "weeklySummary",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_ENGAGEMENT_LOG_HEADER = [] as const;
