// The steps a consult calls for: the colleague's answer to each open
// consult. Like the figures' steps, one task each, made when the
// question was asked (by the tool host), run once, closed on the answer.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";

/** The open consults of a client for a period, as steps for the
 * colleagues asked. */
export async function marketingConsultSteps(ops: MarketingStoreOps,
  client: string, period: string): Promise<MarketingStep[]> {
  const l = await ops.list(client, "consult", (c) => c.state === "open");
  if (!l.ok) return [];
  const tasks = await ops.list(client, "task", (t) => t.period === period
    && t.artifact === "consult");
  const mine = new Set(tasks.ok ? tasks.records.map((t) => t.record.id)
    : []);
  return l.records.filter((c) => mine.has(c.record.consultTask))
    .map((c) => ({ kind: "start", artifact: "consult" as never,
      version: 1, period, key: c.record.id, by: c.record.to }));
}
