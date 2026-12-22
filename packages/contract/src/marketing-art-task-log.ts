import { z } from "zod";
import { IsoDate } from "./primitives";
import {
  MarketingGulfTime,
  marketingProse,
  marketingSection,
  marketingTable,
} from "./marketing-fields";
import { MarketingParty, MarketingTaskState } from "./marketing-fields-b3";
import { MarketingArtifactId } from "./marketing-org";
import { marketingArtifact } from "./marketing-envelope";
import { boundedText } from "./marketing-bounds";

const Move = z.strictObject({
  n: z.number().int().min(1),
  taskId: boundedText(1, 20, "id"),
  artifactId: z.union([MarketingArtifactId, z.literal("none")]),
  owner: MarketingParty,
  from: MarketingTaskState,
  to: MarketingTaskState,
});

const When = z.strictObject({
  n: z.number().int().min(1),
  timestamp: MarketingGulfTime,
  reason: marketingProse(500).nullable(), // null: a dash
});

const FLOW = ["queued", "in-progress", "in-review", "signed-off",
  "delivered"];

function needsReason(m: z.infer<typeof Move>): string | null {
  if (m.to === "blocked") return "a block gives its reason";
  if (m.to === "cancelled") return "a cancellation gives its change id";
  const a = FLOW.indexOf(m.from);
  const b = FLOW.indexOf(m.to);
  return a >= 0 && b >= 0 && b < a ? "a backward move gives its reason"
    : null;
}

const Rows = marketingSection({
  moves: marketingTable(Move, { min: 1 }),
  times: marketingTable(When, { min: 1 }),
});

/** The body of a task log: the header fact and the two row tables. */
export const MarketingTaskLogBody = z.strictObject({
  rowsTo: IsoDate,
  rows: Rows,
}).superRefine((b, ctx) => {
  const { moves, times } = b.rows;
  if (moves.length !== times.length) {
    ctx.addIssue({ code: "custom", path: ["rows", "times"],
      message: "both tables have one row for each n" });
  }
  moves.forEach((m, i) => {
    const t = times[i];
    if (!t) return;
    const at = (k: string) => ["rows", "times", i, k];
    if (t.n !== m.n) {
      ctx.addIssue({ code: "custom", path: at("n"),
        message: "n is the same in both tables" });
    }
    const why = needsReason(m);
    if (why && t.reason === null) {
      ctx.addIssue({ code: "custom", path: at("reason"), message: why });
    }
    const prev = times[i - 1];
    if (prev && t.timestamp < prev.timestamp) {
      ctx.addIssue({ code: "custom", path: at("timestamp"),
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
