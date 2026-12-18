// A change of level: the engine says which standing releases end and
// which are issued again; this applies the answer, in the caller's
// transaction.
import {
  MarketingStandingUsage, marketingPeriodHas, type MarketingPlanApproval,
} from "@payroll/contract";
import { marketingOnSwitch } from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingStatedOf, type MarketingPlanOptions,
} from "./plan-stated";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

async function latestPlan(s: MarketingStoreOps, client: string,
  today: string): Promise<MarketingPlanApproval | null> {
  const l = await s.list(client, "plan-approval");
  if (!l.ok) return null;
  const all = l.records.map((x) => x.record)
    .sort((a, b) => a.period.localeCompare(b.period));
  return all.filter((p) => marketingPeriodHas(p.period, today))
    .pop() ?? all.pop() ?? null;
}

/** Ends and issues standing releases for a move from one level to
 * another. A client with no approved plan has none to change. */
export async function marketingLevelChange(
  s: MarketingStoreOps, a: { client: string; from: 0 | 1 | 2;
    to: 0 | 1 | 2; today: string; planApproved: boolean },
  o: MarketingPlanOptions = {},
): Promise<MarketingActAnswer<{ ended: string[]; issued: string[] }>> {
  if (!a.planApproved) return marketingOk({ ended: [], issued: [] });
  const plan = await latestPlan(s, a.client, a.today);
  const recs = await s.list(a.client, "standing-release");
  const set = await s.get(a.client, "settings", a.client);
  if (!plan || !recs.ok) {
    return marketingActRefuse("facts-missing", "the plan cannot be read");
  }
  const use = await s.list(a.client, "standing-usage",
    (u) => u.period === plan.period);
  if (!use.ok) return marketingActRefuse("facts-missing", "usage unread");
  const stated = await marketingStatedOf(s, plan, o.stated);
  const out = marketingOnSwitch({ from: a.from, to: a.to, today: a.today,
    plan: { approval: plan, replies: set.ok ? set.record.replies : null,
      ...(stated ? { stated } : {}) },
    records: recs.records.map((x) => x.record),
    usage: use.records.map((x) => x.record) });
  if (!out.ok) {
    return marketingActRefuse(out.code === "usage-missing"
      ? "facts-missing" : "rule-refused", out.message);
  }
  return apply(s, a.client, plan.period, out);
}

async function apply(s: MarketingStoreOps, client: string, period: string,
  out: { end: string[]; issue: { id: string }[] }):
  Promise<MarketingActAnswer<{ ended: string[]; issued: string[] }>> {
  for (const id of out.end) {
    const g = await s.get(client, "standing-release", id);
    if (!g.ok) return marketingActRefuse("store-failed", g.message);
    if (g.record.status !== "active") continue;
    const w = await s.replace(client, "standing-release",
      { ...g.record, status: "ended" }, g.version);
    if (!w.ok) return marketingActRefuse("store-failed", w.message);
  }
  for (const rec of out.issue) {
    const w = await s.create(client, "standing-release", rec);
    const u = await s.create(client, "standing-usage",
      MarketingStandingUsage.parse({ record: rec.id, client, period,
        amountSpent: "0.00", actionsPerDay: [] }));
    for (const x of [w, u]) {
      if (!x.ok && x.code !== "exists") {
        return marketingActRefuse("store-failed", x.message);
      }
    }
  }
  return marketingOk({ ended: out.end, issued: out.issue.map((r) => r.id) });
}
