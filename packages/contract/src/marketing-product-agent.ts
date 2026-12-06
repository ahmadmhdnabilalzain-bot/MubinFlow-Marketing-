// A task for an agent and one run of an agent on it.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingPeriod, MarketingRef, marketingProse }
  from "./marketing-fields";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import {
  MarketingClientId,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";

/** One thing an agent is asked to make, built from named versions. */
export const MarketingTask = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  agent: MarketingAgentId,
  artifact: MarketingArtifactId,
  todo: marketingProse(2000),
  builtFrom: z.array(MarketingRef),
  period: MarketingPeriod,
  state: z.enum([
    "queued", "running", "waiting-for-person", "done", "failed",
  ]),
  createdAt: Timestamp,
});
export type MarketingTask = z.infer<typeof MarketingTask>;

/** One run of one agent on one task, with its cost. */
export const MarketingAgentRun = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  task: MarketingId,
  agent: MarketingAgentId,
  model: text(1, 80),
  state: z.enum(["running", "done", "failed", "cancelled"]),
  usage: z.strictObject({
    inputTokens: z.number().int().min(0),
    outputTokens: z.number().int().min(0),
    cachedTokens: z.number().int().min(0),
  }),
  actualCost: MarketingUsdMicros,
  startedAt: Timestamp,
  endedAt: Timestamp.optional(),
  errorData: marketingData(500).optional(),
}).superRefine((r, ctx) => {
  if (r.state !== "running" && !r.endedAt) {
    ctx.addIssue({ code: "custom", path: ["endedAt"],
      message: "a run that has stopped has an end" });
  }
});
export type MarketingAgentRun = z.infer<typeof MarketingAgentRun>;
