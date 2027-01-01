// A task for an agent and one run of an agent on it.
import { z } from "zod";
import { Timestamp, text } from "./primitives";
import { MarketingId } from "./marketing-id";
import { MarketingJobNumber } from "./marketing-product-job";
import { MarketingPeriod, MarketingRef, marketingProse }
  from "./marketing-fields";
import { MarketingAgentId, MarketingArtifactId } from "./marketing-org";
import {
  MarketingClientId,
  MarketingUsdMicros,
  marketingData,
} from "./marketing-product-ids";
import { boundedText } from "./marketing-bounds";

/** The job a task is billed to: a client job, or an internal job
 * `INT-<name>` of the agency's own work (LEDGER 4la). */
export const MarketingTaskJobNumber = z.union([MarketingJobNumber,
  z.string().regex(/^INT-[a-z0-9][a-z0-9-]{0,59}$/)]);

/** One thing an agent is asked to make, built from named versions:
 * its step, artifact, period, key and version are fields. */
export const MarketingTask = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  jobNumber: MarketingTaskJobNumber.optional(),
  /** Declared: a support matter of a client with no order. */
  noOrder: z.literal(true).optional(),
  agent: MarketingAgentId,
  artifact: z.union([MarketingArtifactId, z.literal("consult")]),
  step: z.string().regex(/^[a-z0-9][a-z0-9-]{0,59}$/),
  todo: marketingProse(2000),
  /** A manager's ruling is asked: it runs on the ruling model (5dh). */
  ruling: z.literal(true).optional(),
  /** Askings the seat left unanswered; none of them is a run. */
  silences: z.number().int().min(1).optional(),
  /** The floor sector of the client's business, set on a task for a
   * judged piece so that its maker is given that sector's guidelines
   * (LEDGER 4ol). */
  sector: z.string().regex(/^[a-z][a-z-]{1,40}$/).optional(),
  builtFrom: z.array(MarketingRef),
  period: MarketingPeriod,
  key: z.string().regex(/^[A-Za-z0-9][A-Za-z0-9-]{0,79}$/).optional(),
  version: z.number().int().min(1),
  state: z.enum([
    "queued", "running", "waiting-for-person", "blocked", "done",
    "failed", "cancelled",
  ]),
  blockedReason: z.enum([
    "no-progress", "budget", "run-bound", "facts-unreadable", "failed-run",
    "consult", "payment",
  ]).optional(),
  /** Why a task waits, where the reason alone does not say; for a
   * cancelled task, the reason it was cancelled. */
  blockedNote: text(1, 200).optional(),
  blockedAt: Timestamp.optional(),
  createdAt: Timestamp,
}).superRefine((t, ctx) => {
  const blocked = t.state === "blocked";
  for (const f of ["blockedReason", "blockedAt", "blockedNote"] as
    const) {
    if (f === "blockedNote" && (blocked || t.state === "cancelled")) {
      continue;
    }
    if (blocked && t[f] === undefined) {
      ctx.addIssue({ code: "custom", path: [f],
        message: "a blocked task says why and when" });
    }
    if (!blocked && t[f] !== undefined) {
      ctx.addIssue({ code: "custom", path: [f],
        message: "only a blocked task has it" });
    }
  }
});
export type MarketingTask = z.infer<typeof MarketingTask>;

/** One run of one agent on one task, with its cost. */
export const MarketingAgentRun = z.strictObject({
  id: MarketingId,
  client: MarketingClientId,
  jobNumber: MarketingJobNumber.optional(),
  task: MarketingId,
  /** As on its task: a support matter with no order. */
  noOrder: z.literal(true).optional(),
  agent: MarketingAgentId,
  model: boundedText(1, 80, "id"),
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
  /** The last words of a talk turn's run: kept where it filed none. */
  saidData: marketingData(500).optional(),
}).superRefine((r, ctx) => {
  if (r.state !== "running" && !r.endedAt) {
    ctx.addIssue({ code: "custom", path: ["endedAt"],
      message: "a run that has stopped has an end" });
  }
});
export type MarketingAgentRun = z.infer<typeof MarketingAgentRun>;

/** A paid run on its way: written before it leaves, so that nothing is
 * bought again where no result followed; the result is kept on it until
 * the run and its cost are on the books. Key: the task. */
export const MarketingRunStart = z.strictObject({
  client: MarketingClientId,
  id: MarketingId,
  at: Timestamp,
  /** The runs the task had on file when this one started. */
  before: z.int().min(0),
  run: MarketingAgentRun.optional(),
});
export type MarketingRunStart = z.infer<typeof MarketingRunStart>;
