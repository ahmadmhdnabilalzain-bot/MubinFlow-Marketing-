// The client's approval and release of a document, through the status
// machine. The engine judges every move; this applies its answer.
import { marketingPeriodAt } from "./period-at";
import type {
  MarketingSigner, MarketingStandingRelease, MarketingVisualEvidence,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingLifecycleRow, marketingScreenOf,
  marketingPlanInForce, marketingStandingCovers,
  type MarketingMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingFindDocument, marketingMajorOf } from "./queue-docs";
import { marketingScopeOf, marketingPaidOf } from "./orchestrator-facts";
import { marketingVisualDocProblems } from "./floor-gate";
import {
  marketingKeepShownOptions, marketingTierChoice,
} from "./shown-options";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

/** What a document move is made of. */
export type MarketingDocumentArgs = {
  client: string; signer: MarketingSigner; today: string;
  artifact: string; version: number; proof: string;
  period?: string | undefined; key?: string | undefined;
  /** The tier the client chose (the recommendation only). */
  tier?: string | undefined;
  /** The pictures filed per floor reference (LEDGER 4nt). */
  visualEvidence?: MarketingVisualEvidence | undefined;
};

type Made = { level: 0 | 1 | 2; records: MarketingStandingRelease[];
  /** The client has already approved this version. */
  approved: boolean };

/** A plan whose charge is paid (or that had nothing to charge), for
 * this period, or for any where the document names none. */
async function periodPaid(s: MarketingStoreOps, client: string,
  period: string | undefined): Promise<boolean> {
  const plans = await s.list(client, "plan-approval",
    (p) => period === undefined || p.period === period);
  const charges = await s.list(client, "charge");
  if (!plans.ok || !charges.ok) return false;
  const state = new Map(charges.records.map((c) =>
    [c.record.id, c.record.state]));
  return plans.records.some((p) => marketingPlanInForce({ approved: true,
    nothingToCharge: !p.record.charge,
    chargeState: p.record.charge ? state.get(p.record.charge) : undefined }));
}

async function applied(s: MarketingStoreOps, a: MarketingDocumentArgs,
  make: (d: Made) => MarketingMove[]):
  Promise<MarketingActAnswer<{ status: string }>> {
  const doc = await marketingFindDocument(s, a.client, a);
  if (marketingScreenOf(a.artifact as never) === "plan"
    && !await periodPaid(s, a.client, a.period)) {
    return marketingActRefuse("not-in-force", `${a.artifact} is approved `
      + "and released once the period is paid");
  }
  const floor = await marketingVisualDocProblems(s, a.client, a,
    a.visualEvidence);
  if (floor.length > 0) {
    return marketingActRefuse("rule-refused", floor.join("; "));
  }
  const sw = await s.get(a.client, "switch", a.client);
  const st = await s.list(a.client, "standing-release");
  const all = await s.list(a.client, "document");
  if (!doc.ok) return doc;
  if (!sw.ok || !st.ok || !all.ok) {
    return marketingActRefuse("facts-missing", "the switch is unread");
  }
  const held = doc.found;
  const major = marketingMajorOf(all.records.map((x) => x.record));
  let env = held.record.envelope;
  const records = st.records.map((x) => x.record);
  for (const move of make({ level: sw.record.level, records,
    approved: env.clientApproval !== undefined })) {
    const r = marketingApplyMove(env, move, { today: a.today,
      major, newerSignedOff: false,
      ...standingFor(records, move) });
    if (!r.ok) {
      return marketingActRefuse("rule-refused", `${r.code}: ${r.message}`);
    }
    env = r.envelope;
  }
  const w = await s.replace(a.client, "document",
    { ...held.record, envelope: env }, held.version);
  return w.ok ? marketingOk({ status: env.status })
    : marketingActRefuse("store-failed", w.message);
}

function standingFor(records: MarketingStandingRelease[],
  move: MarketingMove) {
  if (move.kind !== "release" || move.standingRelease === undefined) {
    return {};
  }
  const rec = records.find((r) => r.id === move.standingRelease);
  return rec ? { standingRelease: rec } : {};
}

const approve = (a: MarketingDocumentArgs): MarketingMove => ({
  kind: "client-approve", name: a.signer.name, role: a.signer.role,
  date: a.today, proof: a.proof });

/** The client approves a signed-off document. */
export const marketingApproveDocument = (
  s: MarketingStoreOps, a: MarketingDocumentArgs,
) => applied(s, a, () => [approve(a)]);

function releaseMove(a: MarketingDocumentArgs, level: 0 | 1 | 2,
  records: MarketingStandingRelease[], withApproval: boolean): MarketingMove {
  const row = marketingLifecycleRow(a.artifact as never);
  const cover = row?.clientApproval === "unless-standing"
    ? marketingStandingCovers({ artifact: a.artifact as never,
      client: a.client, level, today: a.today, records,
      ...(row.waivedBy ? { waivedBy: row.waivedBy } : {}) }) : null;
  return { kind: "release", by: a.signer.name, date: a.today, level,
    ...(cover?.ok ? { standingRelease: cover.record } : {}),
    ...(withApproval ? { clientApproval: { name: a.signer.name,
      role: a.signer.role, date: a.today, proof: a.proof } } : {}) };
}

/** The client releases a document: with the standing release that
 * covers it where the engine finds one, else with its own approval. */
export async function marketingReleaseDocument(
  s: MarketingStoreOps, a: MarketingDocumentArgs,
): Promise<MarketingActAnswer<{ status: string }>> {
  const first = await applied(s, a, (d) =>
    [releaseMove(a, d.level, d.records, false)]);
  if (first.ok || !first.message.startsWith("client-approval-not-given")) {
    return first;
  }
  return applied(s, a, (d) => [releaseMove(a, d.level, d.records, true)]);
}

type Tier = { tier: string; contentForPeriod: string;
  boostingForPeriod: string };

/** The client chooses what to buy: the choice is the approval and the
 * release in one move, and the proof says which tier was chosen. A tier
 * writes the period budget from its two sums in the same transaction and
 * works the stored scope out again; `none` writes nothing; the tier that
 * equals the entered budget changes nothing, and the answer says so. */
export async function marketingChooseDocument(
  s: MarketingStoreOps, a: MarketingDocumentArgs,
): Promise<MarketingActAnswer<{ status: string; note?: string }>> {
  const doc = await marketingFindDocument(s, a.client, a);
  // a document the client has already approved is only released
  const first = await applied(s, a, (d) => [...(d.approved ? []
    : [approve(a)]), releaseMove(a, d.level, d.records, false)]);
  if (!first.ok || !doc.ok) return first;
  const tiers = (doc.found.record.body as { tiers?: Tier[] }).tiers ?? [];
  const kept = () => marketingKeepShownOptions(s, a.client,
    marketingTierChoice(`${a.artifact}-v${a.version}`,
      tiers.map((x) => x.tier), a.tier ?? "none"),
    `${a.today}T00:00:00Z`);
  if (a.tier === "none") {
    const k = await kept();
    if (!k.ok) return marketingActRefuse("rule-refused", k.message);
    return marketingOk({ status: first.status,
      note: "the client chose to buy nothing" });
  }
  const t = tiers.find((x) => x.tier === a.tier);
  if (!t) return marketingActRefuse("rule-refused",
    `the recommendation has no ${a.tier} tier`);
  const k = await kept();
  if (!k.ok) return marketingActRefuse("rule-refused", k.message);
  const w = await writeBudget(s, a, t);
  return w.ok ? marketingOk({ status: first.status, ...w.note })
    : w;
}

async function writeBudget(s: MarketingStoreOps, a: MarketingDocumentArgs,
  t: Tier): Promise<MarketingActAnswer<{ note?: { note: string } }>> {
  const period = await marketingPeriodAt(s, a.client, a.today);
  if (period === null) return marketingActRefuse("facts-missing",
    "the client has no period: choose its start and days first");
  const held = await s.get(a.client, "period-budget", period);
  const budgets = { contentCreating: t.contentForPeriod,
    boostingAndOthers: t.boostingForPeriod };
  if (held.ok && held.record.budgets.contentCreating
    === budgets.contentCreating && held.record.budgets.boostingAndOthers
    === budgets.boostingAndOthers) {
    return marketingOk({ note: { note: "the chosen tier equals the "
      + "budget entered: nothing changed" } });
  }
  const rec = { client: a.client, period, budgets,
    ...(held.ok && held.record.days ? { days: held.record.days } : {}),
    enteredAt: `${a.today}T00:00:00Z`, via: "tier-choice" as const };
  const put = held.ok
    ? await s.replace(a.client, "period-budget", rec, held.version)
    : await s.create(a.client, "period-budget", rec);
  if (!put.ok) return marketingActRefuse("store-failed", put.message);
  return rescope(s, a, period);
}

async function rescope(s: MarketingStoreOps, a: MarketingDocumentArgs,
  period: string): Promise<MarketingActAnswer<{ note?: { note: string } }>> {
  const pr = await s.get(a.client, "profile", a.client);
  const scope = pr.ok ? await marketingScopeOf(s, a.client, period,
    marketingPaidOf(pr.record)) : null;
  if (!scope) return marketingActRefuse("facts-missing",
    "the scope cannot be worked out again");
  const held = await s.get(a.client, "scope", period);
  const w = held.ok
    ? await s.replace(a.client, "scope", scope, held.version)
    : await s.create(a.client, "scope", scope);
  return w.ok ? marketingOk({ note: { note: "the budget is written from "
    + "the chosen tier and the scope is worked out again" } })
    : marketingActRefuse("store-failed", w.message);
}

/** The client sends a document back to its maker, with the plan's own
 * documents included: sending back approves nothing, so the rule that
 * the plan alone approves them does not stand in its way. */
export const marketingReturnDocument = (
  s: MarketingStoreOps, a: MarketingDocumentArgs,
) => applied(s, a, () => [{ kind: "client-return",
  name: a.signer.name, role: a.signer.role, date: a.today }]);
