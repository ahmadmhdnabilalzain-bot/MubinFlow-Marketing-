import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { MarketingPercent } from "./marketing-fields";
import { MarketingParty } from "./marketing-fields-b3";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import { boundedText } from "./marketing-bounds";

/** Deliverables, table one: what is delivered, when, in which state. */
export const MarketingPlanDeliverable = z.strictObject({
  id: boundedText(1, 20, "id"),
  deliverable: text(1, 120),
  artifactId: MarketingArtifactId,
  due: IsoDate,
  state: z.enum(["queued", "in-progress", "in-review", "signed-off",
    "delivered", "blocked"]),
});

/** Deliverables, table two: who makes it and signs it (null: a dash). */
export const MarketingPlanDeliverableParty = z.strictObject({
  id: boundedText(1, 20, "id"),
  owner: MarketingAgentId,
  signer: MarketingAgentId.nullable(),
});

/** The class of a task. */
export const MarketingTaskClass = z.enum(["copy", "design", "build",
  "sign-off", "client-approval", "filing", "client-input"]);

/** Task schedule, table one: what, who, how long. */
export const MarketingPlanTask = z.strictObject({
  id: boundedText(1, 20, "id"),
  task: text(1, 120),
  owner: MarketingParty,
  days: z.number().min(0),
  class: MarketingTaskClass,
});

/** Task schedule, table two: signer, outside party, dates, order. */
export const MarketingPlanDates = z.strictObject({
  id: boundedText(1, 20, "id"),
  signer: MarketingAgentId.nullable(),
  outsideParty: text(1, 120).nullable(),
  start: IsoDate,
  end: IsoDate,
  after: z.array(text(1, 20)),
});

/** One line of the responsibility matrix: one A, at most two C. */
export const MarketingPlanRaci = z.strictObject({
  deliverable: text(1, 120),
  r: MarketingAgentId,
  a: MarketingAgentId,
  c: z.array(MarketingAgentId).max(2),
  i: z.array(MarketingAgentId),
});

const isMonday = (d: string) => new Date(`${d}T00:00:00Z`)
  .getUTCDay() === 1;

/** One agent-week of capacity: the week is its Monday. */
export const MarketingPlanCapacity = z.strictObject({
  agent: MarketingAgentId,
  week: IsoDate.refine(isMonday, { message: "the week is its Monday" }),
  plannedHours: z.number().min(0),
  availableHours: z.number().min(0),
  percent: MarketingPercent,
});
