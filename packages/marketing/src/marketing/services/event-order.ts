// The order of a matter: that of the record it is about. Where that
// record has none the matter is the client's own.
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingClientWide } from "./job-of";
import { marketingAlarmOfStep } from "./orchestrator-figures";

/** A row's order: the one it asked with, or that of a task it names. */
async function rowJob(tx: MarketingStoreOps, client: string,
  key: string): Promise<string | undefined> {
  const l = await tx.list(client, "alarm");
  const a = l.ok ? marketingAlarmOfStep(l.records.map((x) => x.record), key)
    : undefined;
  if (a?.asked?.length === 1) return a.asked[0];
  for (const word of a?.subject.split(" ") ?? []) {
    const t = await tx.get(client, "task", word);
    if (t.ok) return t.record.jobNumber;
  }
  return undefined;
}

/** The task's order fields for a step no document opened. A request of
 * the client's and a platform's call name no record with an order. */
export async function marketingEventOrder(tx: MarketingStoreOps,
  client: string, s: MarketingStep):
  Promise<{ jobNumber?: string; noOrder?: true }> {
  const job = s.artifact === "escalation" && s.key?.startsWith("alarm-")
    ? await rowJob(tx, client, s.key) : undefined;
  return job === undefined ? marketingClientWide(s) : { jobNumber: job };
}
