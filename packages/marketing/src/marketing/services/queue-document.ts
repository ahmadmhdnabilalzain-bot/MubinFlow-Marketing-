// The client's approval and release of a document, through the status
// machine. The engine judges every move; this applies its answer.
import type {
  MarketingSigner, MarketingStandingRelease, MarketingVisualEvidence,
} from "@payroll/contract";
import {
  marketingApplyMove, marketingLifecycleRow,
  marketingStandingCovers,
  type MarketingMove,
} from "@payroll/engine/marketing";
import { marketingOk, type MarketingStoreOps } from "../ports";
import { marketingFindDocument, marketingMajorOf } from "./queue-docs";
import { marketingVisualDocProblems } from "./floor-gate";
import {
  marketingAboutDocument, marketingTalkShut,
} from "./talk-door";
import {
  marketingActRefuse, type MarketingActAnswer,
} from "./queue-types";

/** What a document move is made of. */
export type MarketingDocumentArgs = {
  client: string; signer: MarketingSigner; today: string;
  artifact: string; version: number; proof: string;
  period?: string | undefined; key?: string | undefined;
  jobNumber?: string | undefined;
  /** The pictures filed per floor reference (LEDGER 4nt). */
  visualEvidence?: MarketingVisualEvidence | undefined;
};

type Made = { level: 0 | 1 | 2; records: MarketingStandingRelease[];
  /** The client has already approved this version. */
  approved: boolean };

async function applied(s: MarketingStoreOps, a: MarketingDocumentArgs,
  make: (d: Made) => MarketingMove[], back = false):
  Promise<MarketingActAnswer<{ status: string }>> {
  const doc = await marketingFindDocument(s, a.client, a);
  // the floor bars putting a piece to the client, not their sending back
  const floor = back ? [] : await marketingVisualDocProblems(s, a.client, a,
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
  const moves = make({ level: sw.record.level,
    records: st.records.map((x) => x.record),
    approved: held.record.envelope.clientApproval !== undefined });
  const shut = moves.some((m) => m.kind === "release")
    ? await marketingTalkShut(s, a.client,
      marketingAboutDocument(held.record)) : null;
  let asked: typeof held.record.releaseAsked;
  const major = marketingMajorOf(all.records.map((x) => x.record));
  let env = held.record.envelope;
  const records = st.records.map((x) => x.record);
  for (const move of moves) {
    const r = marketingApplyMove(env, move, { today: a.today,
      major, newerSignedOff: false,
      ...standingFor(records, move) });
    if (!r.ok) {
      return marketingActRefuse("rule-refused", `${r.code}: ${r.message}`);
    }
    // a release that would go, held by a talk: the yes is kept instead
    if (shut && move.kind === "release") {
      asked = { signer: a.signer, date: a.today };
    } else env = r.envelope;
  }
  const { releaseAsked: _was, ...rest } = held.record;
  const w = await s.replace(a.client, "document", { ...rest, envelope: env,
    ...(asked ? { releaseAsked: asked } : {}) }, held.version);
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

/** Released work a sent-back, unpublished post was made from. */
export const marketingReturnPostDocument = (
  s: MarketingStoreOps, a: MarketingDocumentArgs,
) => applied(s, a, () => [{ kind: "post-return",
  name: a.signer.name, role: a.signer.role, date: a.today }], true);

export const marketingReturnDocument = (
  s: MarketingStoreOps, a: MarketingDocumentArgs,
) => applied(s, a, () => [{ kind: "client-return",
  name: a.signer.name, role: a.signer.role, date: a.today }], true);
