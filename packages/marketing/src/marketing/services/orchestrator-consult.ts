// The steps a consult calls for: the colleague's answer to each open
// consult. Like the figures' steps, one task each, made when the
// question was asked (by the tool host), run once, closed on the answer.
import {
  marketingTalkWaits, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** The talks not ended of a client for a period, as steps for the
 * agents whose move they wait for: a move lost with its run is taken up
 * again. */
export async function marketingConsultSteps(ops: MarketingStoreOps,
  client: string, period: string): Promise<MarketingStep[]> {
  const l = await ops.list(client, "consult", (c) => c.state !== "confirmed");
  if (!l.ok) return [];
  const tasks = await ops.list(client, "task", (t) => t.period === period
    && t.artifact === "consult" && t.state !== "done");
  if (!tasks.ok) return [];
  const mine = new Map(tasks.records.map((t) => [t.record.id, t.record]));
  const waits = (c: (typeof l.records)[number]["record"]) =>
    c.turns === undefined && c.state === "open" ? [c.to]
      : marketingTalkWaits(c);
  // a task may carry several talks: one step for it
  const steps = new Map<string, MarketingStep>();
  for (const c of l.records) {
    for (const who of waits(c.record)) {
      const task = mine.get(who === c.record.asker ? c.record.askerTask
        : c.record.consultTask);
      if (task?.agent !== who) continue;
      steps.set(task.id, { kind: "start", artifact: "consult" as never,
        version: task.version, period, key: task.key ?? c.record.id,
        by: who });
    }
  }
  return [...steps.values()];
}
