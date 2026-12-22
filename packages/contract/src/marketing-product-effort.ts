// The effort record: one row per finished task, written by the host
// and never by an agent. It says what a task cost the agency in runs
// and model cost, under which client, agent, document and job.
import { z } from "zod";
import { Timestamp } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod } from "./marketing-fields";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import {
  MarketingClientId, MarketingUsdMicros,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** The kinds of effort a finished task is booked as. */
export const MARKETING_EFFORT_KINDS = [
  "work", "review", "sign-off", "meeting", "consult", "escalation",
] as const;
export const MarketingEffortKind = z.enum(MARKETING_EFFORT_KINDS);
export type MarketingEffortKind = z.infer<typeof MarketingEffortKind>;

/** One finished task. Key: the task's id, so a task books once. The
 * `jobRef` is the task's source document (`artifact@version`) or
 * work request, and null where it has neither. */
export const MarketingEffortRow = z.strictObject({
  client: MarketingClientId,
  task: MarketingId,
  agent: MarketingAgentId,
  artifact: z.union([MarketingArtifactId, z.literal("consult")]),
  kind: MarketingEffortKind,
  jobRef: boundedText(1, 120, "id").nullable(),
  period: MarketingPeriod,
  runs: z.number().int().min(0),
  /** Millionths of a US dollar: the model cost of the task's runs. */
  cost: MarketingUsdMicros,
  startedAt: Timestamp,
  endedAt: Timestamp,
});
export type MarketingEffortRow = z.infer<typeof MarketingEffortRow>;

/** The sums of rows over a period: runs and cost for a group. */
export const MarketingEffortSum = z.strictObject({
  tasks: z.number().int().min(0),
  runs: z.number().int().min(0),
  cost: MarketingUsdMicros,
});
export type MarketingEffortSum = z.infer<typeof MarketingEffortSum>;
