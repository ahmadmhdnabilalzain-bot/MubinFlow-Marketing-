// What a stored task says about its step, and the id of a task: one
// for each client, document identity, step and version.
import { z } from "zod";
import {
  MarketingArtifactId, MarketingEscalateReason, MarketingPeriod,
} from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import { marketingKeyedId } from "./common";

const Todo = z.strictObject({
  step: z.enum(["start", "submit", "review", "sign-off", "return",
    "approve", "client-approve", "release", "show", "supersede"]),
  artifact: MarketingArtifactId,
  version: z.number().int().min(1),
  period: MarketingPeriod.optional(),
  key: z.string().min(1).max(80).optional(),
  openItems: z.array(z.string()).optional(),
  reason: MarketingEscalateReason.optional(),
});

/** What a task asks: the step and the document it is on. */
export type MarketingTodo = z.infer<typeof Todo>;

/** The id of the task for a step of a client: the same step, the same
 * id, so a second orchestrator makes the same task, never another. */
export function marketingTaskId(client: string, s: MarketingStep): string {
  return marketingKeyedId("task", client, s.kind, s.artifact,
    s.period ?? "-", s.key ?? "-", String(s.version), String(s.by));
}

/** The text of a task's `todo`, for a step. Open items from a return
 * are written in as data: the agent's own earlier words. */
export function marketingTodoOf(s: MarketingStep,
  openItems: readonly string[] = []): string {
  return JSON.stringify({ step: s.kind, artifact: s.artifact,
    version: s.version, ...(s.period === undefined ? {}
      : { period: s.period }), ...(s.key === undefined ? {}
      : { key: s.key }),
    ...(openItems.length > 0 ? { openItems: [...openItems] } : {}) });
}

/** The step a stored task asks, or null when its text is not one. */
export function marketingTodoRead(todo: unknown): MarketingTodo | null {
  try {
    const r = Todo.safeParse(JSON.parse(String(todo)));
    return r.success ? r.data : null;
  } catch {
    return null;
  }
}

/** The version a task's step makes: a start makes its own version, a
 * submit of a returned document makes the next. */
export function marketingMakes(t: MarketingTodo): number | null {
  if (t.step === "start") return t.version;
  return t.step === "submit" ? t.version + 1 : null;
}
