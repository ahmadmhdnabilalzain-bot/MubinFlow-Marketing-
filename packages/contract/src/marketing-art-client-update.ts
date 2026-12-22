import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingClock,
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingAgentId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import { MARKETING_PATH_CHARS, boundedText } from "./marketing-bounds";

const Decision = z.strictObject({
  what: text(1, 400),
  decidedBy: MarketingPerson,
  file: marketingKnown(boundedText(1, MARKETING_PATH_CHARS, "path")),
  date: IsoDate,
});

const Milestone = z.strictObject({
  milestone: text(1, 200),
  status: z.enum(["done", "on-track", "at-risk", "late"]),
  date: IsoDate,
});

const Deliverable = z.strictObject({
  deliverable: text(1, 300),
  date: IsoDate,
});

const Result = z.strictObject({
  name: text(1, 120),
  value: MarketingQuantity,
  target: marketingKnown(MarketingQuantity),
  window: marketingSection({ from: IsoDate, to: IsoDate }),
  meaning: marketingProse(500),
});

/** The body of the weekly client update, one key per template section. */
export const MarketingClientUpdateBody = z.strictObject({
  headline: marketingProse(2000),
  meeting: marketingSection({
    date: IsoDate,
    minutes: z.number().int().min(1),
    attendees: marketingTable(
      z.union([MarketingAgentId, MarketingPerson]), { min: 1 }),
    nextMeeting: marketingSection({ date: IsoDate, time: MarketingClock }),
  }),
  decisionsMade: marketingTable(Decision),
  progressAgainstThePlan: marketingSection({
    milestones: marketingTable(Milestone, { min: 1 }),
    dueNextWeek: marketingTable(Deliverable, { min: 3, max: 3 }),
  }),
  resultsThisWeek: marketingTable(Result, { min: 3, max: 5 }),
});
export type MarketingClientUpdateBody =
  z.infer<typeof MarketingClientUpdateBody>;

/** The whole weekly client update: frame and body. */
export const MarketingClientUpdate =
  marketingArtifact("client-update", MarketingClientUpdateBody);
export type MarketingClientUpdate = z.infer<typeof MarketingClientUpdate>;

/** Template heading -> body key (the header block is the frame). */
export const MARKETING_CLIENT_UPDATE_SECTIONS = {
  "Headline": "headline",
  "Meeting": "meeting",
  "Decisions made": "decisionsMade",
  "Progress against the plan": "progressAgainstThePlan",
  "Results this week": "resultsThisWeek",
} as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_CLIENT_UPDATE_HEADER = [] as const;
