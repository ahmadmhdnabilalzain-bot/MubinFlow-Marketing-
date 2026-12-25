// The steps a consult calls for: the colleague's answer to each open
// consult. Like the figures' steps, one task each, made when the
// question was asked (by the tool host), run once, closed on the answer.
import {
  marketingTalkWaits, type MarketingStep,
} from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** The talks not ended of a client for a period, as steps for the
 * agents whose move they wait for: a move lost with its run is taken up
 * again, and one whose run ended without it shows as stuck. An opener
 * with another answer still out is not yet due. */
export async function marketingConsultSteps(ops: MarketingStoreOps,
  client: string, period: string): Promise<MarketingStep[]> {
  const l = await ops.list(client, "consult", (c) => c.state !== "confirmed");
  if (!l.ok) return [];
  const tasks = await ops.list(client, "task", (t) => t.period === period
    && t.artifact === "consult");
  if (!tasks.ok) return [];
  const mine = new Map(tasks.records.map((t) => [t.record.id, t.record]));
  const waits = (c: (typeof l.records)[number]["record"]) =>
    c.turns === undefined && c.state === "open" ? [c.to]
      : marketingTalkWaits(c);
  const notDue = (c: (typeof l.records)[number]["record"]) =>
    l.records.some(({ record: o }) => o.id !== c.id && o.state === "open"
      && o.askerTask === c.askerTask && o.asker === c.asker);
  return l.records.flatMap((c) => waits(c.record).filter((who) =>
    !(who === c.record.asker && c.record.state === "answered"
      && notDue(c.record))).flatMap(
    (who) => {
      const task = mine.get(who === c.record.asker ? c.record.askerTask
        : c.record.consultTask);
      return task && task.agent === who ? [{ kind: "start" as const,
        artifact: "consult" as never, version: task.version, period,
        key: c.record.id, by: who }] : [];
    }));
}
