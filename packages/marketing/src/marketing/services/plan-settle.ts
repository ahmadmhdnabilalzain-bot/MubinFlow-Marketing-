// Settling an approved plan, once it is in force: in one transaction
// the switch learns of the plan, each listed document gets the client's
// approval and release, the standing releases the plan supports are
// made with their usage rows at zero, and the approval names them. A
// pending or failed charge leaves everything as it was.
import {
  MarketingStandingUsage, marketingLevelOf, type MarketingPlanApproval,
  type MarketingStandingRelease, type MarketingSwitch,
} from "@payroll/contract";
import {
  marketingLifecycleRow, marketingPlanInForce, marketingStandingFromPlan,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingKeyedId } from "./common";
import { marketingFindDocument } from "./queue-docs";
import { marketingDocumentHash } from "./plan-shown";
import {
  marketingApproveDocument, marketingReleaseDocument,
} from "./queue-document";
import {
  marketingStatedOf, type MarketingPlanOptions,
} from "./plan-stated";
import { marketingAuditSigner, marketingTx,
} from "./queue-seat";
import {
  marketingActRefuse, type MarketingActAnswer, type MarketingActPorts,
} from "./queue-types";

type Done = { approval: string; released: string[]; standing: string[];
  already: boolean };

async function inForce(s: MarketingStoreOps, client: string,
  period: string): Promise<MarketingActAnswer<{ approval:
  MarketingPlanApproval; version: number }>> {
  const plans = await s.list(client, "plan-approval",
    (p) => p.period === period);
  const charges = await s.list(client, "charge");
  if (!plans.ok || !charges.ok) {
    return marketingActRefuse("store-failed", "cannot read");
  }
  if (plans.records.length === 0) {
    return marketingActRefuse("not-found", "no plan is approved");
  }
  const state = new Map(charges.records.map((c) =>
    [c.record.id, c.record.state]));
  const hit = plans.records.find((p) => marketingPlanInForce({
    approved: true, nothingToCharge: !p.record.charge,
    chargeState: p.record.charge ? state.get(p.record.charge) : undefined }));
  return hit ? marketingOk({ approval: hit.record, version: hit.version })
    : marketingActRefuse("not-in-force", "the charge is not paid");
}

/** The documents are as they were shown: each still has its hash. */
async function unchanged(s: MarketingStoreOps, a: MarketingPlanApproval):
  Promise<MarketingActAnswer<object>> {
  const shown = await s.get(a.client, "plan-shown", a.id);
  if (!shown.ok) {
    return marketingActRefuse("facts-missing",
      "what the plan screen showed was not kept");
  }
  for (const ref of a.documents) {
    const doc = await marketingFindDocument(s, a.client,
      { ...ref, period: a.period });
    const was = shown.record.documents.find((d) =>
      d.artifact === ref.artifact && d.version === ref.version);
    if (!doc.ok) return doc;
    if (!was || was.hash !== marketingDocumentHash(doc.found.record)) {
      return marketingActRefuse("hash-changed",
        `${ref.artifact} changed after it was shown`);
    }
  }
  return marketingOk();
}

async function lift(s: MarketingStoreOps, a: MarketingPlanApproval,
  now: string): Promise<MarketingActAnswer<{ sw: MarketingSwitch;
  fresh: boolean }>> {
  const got = await s.get(a.client, "switch", a.client);
  if (!got.ok) return marketingActRefuse("no-switch", "no switch is kept");
  if (got.record.planApproved) return marketingOk({ sw: got.record,
    fresh: false });
  const sw = { ...got.record, planApproved: true,
    level: marketingLevelOf({ ...got.record, planApproved: true }),
    changedBy: a.approvedBy, changed: "plan" as const, changedAt: now };
  const w = await s.replace(a.client, "switch", sw, got.version);
  return w.ok ? marketingOk({ sw, fresh: true })
    : marketingActRefuse("store-failed", w.message);
}

async function documents(s: MarketingStoreOps, a: MarketingPlanApproval,
  today: string): Promise<MarketingActAnswer<{ moved: string[] }>> {
  const moved: string[] = [];
  for (const ref of a.documents) {
    const doc = await marketingFindDocument(s, a.client,
      { ...ref, period: a.period });
    if (!doc.ok) return doc;
    const env = doc.found.record.envelope;
    if (env.status === "released" || env.status === "superseded") continue;
    const args = { client: a.client, signer: a.approvedBy, today,
      artifact: ref.artifact, version: ref.version, period: a.period,
      via: "plan" as const,
      proof: `plan ${a.id} approved by ${a.approvedBy.userId}` };
    const row = marketingLifecycleRow(ref.artifact);
    if (row?.clientApproval !== "none" && !env.clientApproval
      && env.status === "signed-off") {
      const ok = await marketingApproveDocument(s, args);
      if (!ok.ok) return ok;
    }
    const r = await marketingReleaseDocument(s, args);
    if (!r.ok) return r;
    if (r.status === "released") {
      moved.push(`${ref.artifact}/${ref.version}`);
    }
  }
  return marketingOk({ moved });
}

async function standing(s: MarketingStoreOps, a: MarketingPlanApproval,
  sw: MarketingSwitch, today: string, o: MarketingPlanOptions):
  Promise<MarketingActAnswer<{ ids: string[]; fresh: boolean }>> {
  const set = await s.get(a.client, "settings", a.client);
  const stated = await marketingStatedOf(s, a, o.stated);
  const made = marketingStandingFromPlan({ approval: a, level: sw.level,
    replies: set.ok ? set.record.replies : null, releasedOn: today,
    ...(stated ? { stated } : {}),
    releasedBy: { name: a.approvedBy.name, role: a.approvedBy.role } });
  if (!made.ok) return marketingActRefuse("rule-refused", made.message);
  let fresh = false;
  for (const rec of made.create) {
    const w = await keep(s, rec, a.period);
    if (!w.ok) return w;
    fresh = fresh || w.fresh;
  }
  return marketingOk({ ids: made.create.map((r) => r.id), fresh });
}

async function keep(s: MarketingStoreOps, rec: MarketingStandingRelease,
  period: string): Promise<MarketingActAnswer<{ fresh: boolean }>> {
  const w = await s.create(rec.client, "standing-release", rec);
  if (!w.ok && w.code !== "exists") {
    return marketingActRefuse("store-failed", w.message);
  }
  const u = await s.create(rec.client, "standing-usage",
    MarketingStandingUsage.parse({ record: rec.id, client: rec.client,
      period, amountSpent: "0.00", actionsPerDay: [] }));
  if (!u.ok && u.code !== "exists") {
    return marketingActRefuse("store-failed", u.message);
  }
  return marketingOk({ fresh: w.ok });
}

async function step(s: MarketingStoreOps, o: MarketingPlanOptions,
  client: string, period: string, today: string, now: string):
  Promise<MarketingActAnswer<Done>> {
  const f = await inForce(s, client, period);
  if (!f.ok) return f;
  const a = f.approval;
  const same = await unchanged(s, a);
  if (!same.ok) return same;
  const up = await lift(s, a, now);
  if (!up.ok) return up;
  const docs = await documents(s, a, today);
  if (!docs.ok) return docs;
  const st = await standing(s, a, up.sw, today, o);
  if (!st.ok) return st;
  const named = [...new Set([...a.standingReleases, ...st.ids])];
  if (named.length !== a.standingReleases.length) {
    const w = await s.replace(client, "plan-approval",
      { ...a, standingReleases: named }, f.version);
    if (!w.ok) return marketingActRefuse("store-failed", w.message);
  }
  return marketingOk({ approval: a.id, released: docs.moved,
    standing: st.ids, already: !up.fresh && docs.moved.length === 0
      && !st.fresh });
}

/** Applies the plan of a period if it is in force, once. */
export async function marketingPlanSettle(
  p: MarketingActPorts, o: MarketingPlanOptions, client: string,
  period: string, today: string,
): Promise<MarketingActAnswer<Done>> {
  const now = await p.clock.now();
  if (!now.ok) return marketingActRefuse("no-clock", now.message);
  const tx = await marketingTx(p.store, client, (s) =>
    step(s, o, client, period, today, now.instant));
  if (!tx.ok) {
    if (tx.code === "not-found") await tellUnapproved(p, client);
    return tx as never;
  }
  const done = tx as unknown as Done;
  const plan = await p.store.get(client, "plan-approval", done.approval);
  if (!plan.ok) return marketingActRefuse("store-failed", "unread");
  const a = await marketingAuditSigner(p, client, plan.record.approvedBy,
    now.instant, "release", [done.approval],
    marketingKeyedId("audit-settle", client, done.approval));
  return a.ok ? marketingOk(done) : a;
}

/** A paid plan charge with no approval stored: the operator is told,
 * once for each charge. `plan-shown` (approval id, period, who
 * approved, documents) with the charge and the period's budget is what
 * billing needs to write the approval again without the client. */
async function tellUnapproved(p: MarketingActPorts, client: string) {
  const ch = await p.store.list(client, "charge",
    (c) => c.for.kind === "plan" && c.state === "succeeded");
  const pl = await p.store.list(client, "plan-approval");
  if (!ch.ok || !pl.ok) return;
  const have = new Set(pl.records.map((x) => x.record.id));
  for (const c of ch.records.map((x) => x.record)) {
    if (c.for.kind !== "plan" || have.has(c.for.planApproval)) continue;
    await p.notify.put(client, { to: { kind: "operator" },
      kind: "operator-advice", refersTo: ["paid-plan-without-approval",
        c.id], idempotencyKey: marketingKeyedId("unapproved", client,
        c.id) });
  }
}
