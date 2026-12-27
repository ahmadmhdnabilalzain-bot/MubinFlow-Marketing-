// A consult from the task of a held talk's own alarm, to the seat that
// is silent on it, is the same matter: it joins the talk that is open.
// A new talk would raise a new alarm for the same silence, without end.
import type { MarketingTask } from "@payroll/contract";
import { marketingAlarmStepKey } from "./orchestrator-figures";
import { marketingKeyOf } from "./support-row";
import type { MarketingStoreOps } from "../ports";

export async function marketingHeldTalkJoined(ops: MarketingStoreOps,
  task: MarketingTask, to: string): Promise<string | null> {
  if (task.artifact !== "escalation" || !task.key?.startsWith("alarm-")) {
    return null;
  }
  const l = await ops.list(task.client, "alarm", (a) =>
    a.kind === "talk-held" && a.answer === undefined
    && marketingKeyOf(marketingAlarmStepKey(a), task.key));
  const subject = l.ok ? l.records[0]?.record.subject : undefined;
  const id = /^talk (\S+)/.exec(subject ?? "")?.[1];
  if (id === undefined) return null;
  const t = await ops.get(task.client, "consult", id);
  return t.ok && t.record.to === to ? id : null;
}
