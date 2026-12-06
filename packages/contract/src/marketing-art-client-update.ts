import { z } from "zod";
import { IsoDate, text } from "./primitives";
import {
  MarketingPerson,
  MarketingQuantity,
  marketingKnown,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingClock } from "./marketing-fields-b7b";
import { marketingArtifact } from "./marketing-envelope";

const Decision = z.strictObject({
  what: text(1, 400),
  decidedBy: MarketingPerson,
  file: marketingKnown(text(1, 200)),
  date: IsoDate,
});

const Milestone = z.strictObject({
  milestone: text(1, 200),
  status: z.enum(["done", "on-track", "at-risk", "late"]),
});

const Deliverable = z.strictObject({
  deliverable: text(1, 300),
  date: IsoDate,
});

const Result = z.strictObject({
  name: text(1, 120),
  value: MarketingQuantity,
  target: marketingKnown(MarketingQuantity),
  window: text(1, 80),
  meaning: marketingProse(500),
});

/** The body of the weekly client update, one key per template section. */
export const MarketingClientUpdateBody = z.strictObject({
  headline: marketingSection({
    text: marketingProse(1000),
    arabicSummary: z.strictObject({
      text: marketingProse(600),
      gloss: marketingProse(600),
    }).optional(),
  }),
  meeting: marketingSection({
    date: IsoDate,
    minutes: z.number().int().min(1),
    attendees: marketingTable(MarketingPerson, { min: 1 }),
    nextMeeting: marketingSection({ date: IsoDate, time: MarketingClock }),
  }),
  decisionsMade: marketingTable(Decision),
  progressAgainstThePlan: marketingSection({
    milestones: marketingTable(Milestone, { min: 1 }),
    dueNextWeek: marketingTable(Deliverable, { min: 3, max: 3 }),
  }),
  resultsThisWeek: marketingSection({
    numbers: marketingTable(Result, { min: 3, max: 5 }),
    dataLag: marketingProse(500),
  }),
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
