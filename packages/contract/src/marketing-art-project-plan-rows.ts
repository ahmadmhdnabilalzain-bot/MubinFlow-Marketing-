import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingPercent, MarketingWeek } from "./marketing-fields";
import { MarketingParty } from "./marketing-fields-b3";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";

/** One deliverable of the plan: a row per roadmap action. */
export const MarketingPlanDeliverable = z.strictObject({
  id: text(1, 20),
  deliverable: text(1, 120),
  artifactId: MarketingArtifactId,
  owner: MarketingParty,
  signer: MarketingParty,
  due: IsoDate,
  state: z.enum(["queued", "in-progress", "in-review", "signed-off",
    "delivered", "blocked"]),
});

/** The class of a task. */
export const MarketingTaskClass = z.enum(["copy", "design", "build",
  "sign-off", "client-approval", "filing", "client-input"]);

/** Table one of the schedule: who does what, for how long. */
export const MarketingPlanTask = z.strictObject({
  id: text(1, 20),
  task: text(1, 120),
  owner: MarketingParty,
  signer: MarketingParty.nullable(),
  days: z.number().min(0),
  class: MarketingTaskClass,
});

/** Table two of the schedule: when, and after which tasks. */
export const MarketingPlanDates = z.strictObject({
  id: text(1, 20),
  start: IsoDate,
  end: IsoDate,
  after: z.array(text(1, 20)),
});

/** One row of the responsibility matrix: one A, at most two C. */
export const MarketingPlanRaci = z.strictObject({
  deliverable: text(1, 120),
  r: MarketingAgentId,
  a: MarketingAgentId,
  c: z.array(MarketingAgentId).max(2),
  i: z.array(MarketingAgentId),
});

/** One agent-week of capacity. */
export const MarketingPlanCapacity = z.strictObject({
  agent: MarketingAgentId,
  week: MarketingWeek,
  plannedHours: z.number().min(0),
  availableHours: z.number().min(0),
  percentLoaded: MarketingPercent,
});
