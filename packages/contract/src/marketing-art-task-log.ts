import { z } from "zod";
import { IsoDate, text } from "./primitives";
import { marketingProse, marketingTable } from "./marketing-fields";
import {
  MarketingParty,
  MarketingStamp,
  MarketingTaskState,
} from "./marketing-fields-b3";
import { MarketingArtifactId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";

const Row = z.strictObject({
  taskId: text(1, 20),
  artifactId: z.union([MarketingArtifactId, z.literal("none")]),
  owner: MarketingParty,
  from: MarketingTaskState,
  to: MarketingTaskState,
  timestamp: MarketingStamp,
  reason: marketingProse(500).or(z.literal("")),
});

const FLOW = ["queued", "in-progress", "in-review", "signed-off",
  "delivered"];

function needsReason(r: z.infer<typeof Row>): string | null {
  if (r.reason !== "") return null;
  if (r.to === "blocked") return "a block gives its reason";
  if (r.to === "cancelled") return "a cancellation gives its change id";
  const a = FLOW.indexOf(r.from);
  const b = FLOW.indexOf(r.to);
  if (a >= 0 && b >= 0 && b < a) return "a backward move gives its reason";
  return null;
}

/** The body of a task log: the header fact and the rows table. */
export const MarketingTaskLogBody = z.strictObject({
  rowsTo: IsoDate,
  rows: marketingTable(Row, { min: 1 }),
}).superRefine((b, ctx) => {
  b.rows.forEach((r, i) => {
    const why = needsReason(r);
    if (why) ctx.addIssue({ code: "custom", message: why,
      path: ["rows", i, "reason"] });
    const prev = b.rows[i - 1];
    if (prev && r.timestamp < prev.timestamp) {
      ctx.addIssue({ code: "custom", path: ["rows", i, "timestamp"],
        message: "rows are appended in time order" });
    }
  });
});
export type MarketingTaskLogBody = z.infer<typeof MarketingTaskLogBody>;

/** The whole task log: frame and body. */
export const MarketingTaskLog =
  marketingArtifact("task-log", MarketingTaskLogBody);
export type MarketingTaskLog = z.infer<typeof MarketingTaskLog>;

/** Template heading -> body key. */
export const MARKETING_TASK_LOG_SECTIONS = { "Rows": "rows" } as const;

/** Body keys that hold header facts and have no `## ` heading. */
export const MARKETING_TASK_LOG_HEADER = ["rowsTo"] as const;
