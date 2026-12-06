// The client's approval and release of a document, through the status
// machine. The engine judges every move; this applies its answer.
import type {
  MarketingSigner, MarketingStandingRelease,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingLifecycleRow, marketingStandingCovers,
  type MarketingMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

/** What a document move is made of. */
export type MarketingDocumentArgs = {
  client: string; signer: MarketingSigner; today: string;
  artifact: string; version: number; proof: string;
};
type Key = Pick<MarketingDocumentArgs, "artifact" | "version">;
const keyOf = (k: Key) => `${k.artifact}/${k.version}`;

type Made = { level: 0 | 1 | 2; records: MarketingStandingRelease[] };

async function applied(s: MarketingStoreOps, a: MarketingDocumentArgs,
  make: (d: Made) => MarketingMove[]):
  Promise<MarketingActAnswer<{ status: string }>> {
  const doc = await s.get(a.client, "document", keyOf(a));
  const sw = await s.get(a.client, "switch", a.client);
  const st = await s.list(a.client, "standing-release");
  if (!doc.ok) return marketingActRefuse("not-found", "no such document");
  if (!sw.ok || !st.ok) {
    return marketingActRefuse("facts-missing", "the switch is unread");
  }
  let env = doc.record.envelope;
  const records = st.records.map((x) => x.record);
  for (const move of make({ level: sw.record.level, records })) {
    const r = marketingApplyMove(env, move, { today: a.today,
      // contract: missing. Whether a strategy is major is not stored
      // with it; true asks for the approval, the safe way.
      major: true, newerSignedOff: false,
      ...standingFor(records, move) });
    if (!r.ok) {
      return marketingActRefuse("rule-refused", `${r.code}: ${r.message}`);
    }
    env = r.envelope;
  }
  const w = await s.replace(a.client, "document",
    { ...doc.record, envelope: env }, doc.version);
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
