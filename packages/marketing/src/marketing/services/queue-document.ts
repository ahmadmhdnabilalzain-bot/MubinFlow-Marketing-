// The client's approval and release of a document, through the status
// machine. The engine judges every move; this applies its answer.
import type {
  MarketingSigner, MarketingStandingRelease,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingLifecycleRow, marketingScreenOf,
  marketingStandingCovers,
  type MarketingMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingFindDocument, marketingMajorOf } from "./queue-docs";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

/** What a document move is made of. */
export type MarketingDocumentArgs = {
  client: string; signer: MarketingSigner; today: string;
  artifact: string; version: number; proof: string;
  period?: string | undefined; key?: string | undefined;
  /** Set only by the plan approval, which alone moves its documents. */
  via?: "plan";
};

type Made = { level: 0 | 1 | 2; records: MarketingStandingRelease[] };

async function applied(s: MarketingStoreOps, a: MarketingDocumentArgs,
  make: (d: Made) => MarketingMove[]):
  Promise<MarketingActAnswer<{ status: string }>> {
  const doc = await marketingFindDocument(s, a.client, a);
  if (a.via !== "plan" && marketingScreenOf(a.artifact as never)
    === "plan") {
    return marketingActRefuse("plan-only", `${a.artifact} is approved and `
      + "released by the plan approval, once the plan is in force");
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
  for (const move of make({ level: sw.record.level, records })) {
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

/** The client chooses what to buy: the choice is the approval and the
 * release in one move, and the proof says which tier was chosen. */
export const marketingChooseDocument = (
  s: MarketingStoreOps, a: MarketingDocumentArgs,
) => applied(s, a, (d) => [approve(a),
  releaseMove(a, d.level, d.records, false)]);
