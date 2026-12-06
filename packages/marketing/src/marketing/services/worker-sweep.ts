// Before a run leases anything: debts of audit are paid, a hold whose
// reason can change goes back to be judged again, and an action past
// its latest time ends for good, the client told once.
import {
  MARKETING_ACTION_CLASSES, type MarketingAction,
} from "@payroll/contract";
import {
  marketingHoldCanChange, marketingNotAfter,
} from "@payroll/engine/marketing";
import {
  marketingWorkerFinish, type MarketingWorkerCtx,
  type MarketingWorkerResult,
} from "./worker-finish";
import { marketingWorkerAudit } from "./worker-tell";
import { marketingWorkerSettle } from "./worker-store";

type Data = { code?: string; outcome?: string; auditOwed?: boolean;
  auditFails?: number } | null;
const data = (a: MarketingAction) => a.answerData as Data;
const FAILS = 3;

function late(a: MarketingAction, now: string): boolean {
  const kind = MARKETING_ACTION_CLASSES.find((c) => c.id === a.classId)
    ?.kind ?? "";
  const by = marketingNotAfter(a.dueAt, kind, a.payload.type);
  return by !== null && Date.parse(now) > Date.parse(by);
}

/** Appends the audit entries earlier runs owed. */
async function payDebts(c: MarketingWorkerCtx, client: string,
  rows: { record: MarketingAction; version: number }[]) {
  for (const { record: a, version } of rows) {
    if (data(a)?.auditOwed !== true) continue;
    const ok = await marketingWorkerAudit(c.deps, client, a, c.now);
    const d = data(a)!, n = (d.auditFails ?? 0) + 1;
    const next = ok ? (({ auditOwed: _o, auditFails: _f, ...x }) => x)(d)
      : { ...d, auditFails: n };
    await c.deps.store.replace(client, "action", { ...a,
      answerData: next as never }, version);
    if (!ok && n === FAILS) {
      await c.deps.notify.put(client, { to: { kind: "operator" },
        kind: "operator-advice", refersTo: [a.id, "audit-owed"] });
    }
  }
}

/** The sweep of one client's actions. */
export async function marketingWorkerSweep(
  run: MarketingWorkerCtx, client: string,
): Promise<MarketingWorkerResult[]> {
  const sw = await run.deps.store.get(client, "switch", client);
  const c = { ...run, owner: sw.ok ? sw.record.changedBy.userId : "" };
  const all = await c.deps.store.list(client, "action");
  if (!all.ok) return [];
  const out: MarketingWorkerResult[] = [];
  await payDebts(c, client, all.records);
  for (const { record: a, version } of all.records) {
    const waiting = a.state === "stored"
      || (a.state === "held" && data(a)?.outcome !== "awaiting-holder"
        && marketingHoldCanChange(String(data(a)?.code)));
    if (!waiting) continue;
    if (late(a, c.now)) {
      out.push(await marketingWorkerFinish(c, { action: a, version }, {
        outcome: "expired", code: "expired", tell: true, from: a.state }));
    } else if (a.state === "held") {
      await marketingWorkerSettle(c.deps, client, { action: a, version },
        { state: "stored", attempts: a.attempts, answer: a.answerData },
        {}, "held");
    }
  }
  return out;
}
