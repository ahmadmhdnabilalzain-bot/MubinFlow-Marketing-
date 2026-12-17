// The floor verdicts of a job, filed and read (LEDGER 4mg, 4lo): the
// gate before the client's final approval. A page is shown to the client
// for approval only when the build's version has a floor verdict that
// passed; a verdict is filed once, round after round, and the rounds
// run one by one. Nothing here judges: the judge and the comparison are
// elsewhere, and a filed verdict is checked against its own scores.
import {
  MarketingFloorFiled, marketingFloorKey, marketingFloorRoundProblems,
  marketingFloorShownProblems, MarketingVisualFiled,
  marketingVisualCoverageProblems, marketingVisualKindOf,
  marketingVisualShownProblems, type MarketingFloorPieceKind,
  type MarketingJobBy, type MarketingVisualEvidence,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports/common";
import type { MarketingStore, MarketingStoreOps } from "../ports/store";
import { marketingLogIn, type MarketingJobEnv } from "./job";
import { marketingEnsureReferences } from "./references";

/** Files one verdict of the floor gate on a job, in order. */
export function marketingFileFloorVerdict(env: MarketingJobEnv,
  by: MarketingJobBy, v: MarketingFloorFiled):
  Promise<MarketingAnswer<object, string>> {
  marketingEnsureReferences({ evidence: true });
  const ok = MarketingFloorFiled.safeParse(v);
  if (!ok.success) {
    return Promise.resolve(marketingRefuse("bad-verdict",
      ok.error.issues.map((x) => x.message).join("; ")));
  }
  return env.store.transaction(v.client, async (tx) => {
    const all = await tx.list(v.client, "job-floor",
      (x) => x.jobNumber === v.jobNumber);
    if (!all.ok) return all;
    const bad = marketingFloorRoundProblems(
      all.records.map((r) => r.record), v);
    if (bad.length > 0) return marketingRefuse("floor-round", bad.join("; "));
    const put = await tx.create(v.client, "job-floor", v);
    if (!put.ok) return put;
    const ev = await marketingLogIn(tx, env.now, { client: v.client,
      job: v.jobNumber, by, kind: "review-filed",
      ref: marketingFloorKey(v).slice(-120), what: `Floor gate, `
        + `${v.kind} ${v.subject}, round ${v.round}: ${v.outcome}` });
    return ev.ok ? marketingOk() : ev;
  });
}

type Ops = MarketingStore | MarketingStoreOps;

/** Why a version of the build may not go to the client for its final
 * approval: no passing floor verdict of the page; [] otherwise. */
export async function marketingFloorPageProblems(s: Ops, client: string,
  job: string, version: number): Promise<string[]> {
  const all = await s.list(client, "job-floor",
    (x) => x.jobNumber === job && x.kind === "page");
  if (!all.ok) return [`floor gate: ${all.message}`];
  return marketingFloorShownProblems(all.records.map((r) => r.record),
    "page", [`v${version}`], "put to the client for approval");
}

/** The piece a visual floor verdict is asked of. */
export type MarketingVisualWant = { kind: MarketingFloorPieceKind;
  subject: string; version: string };

/** Why a piece may not be shown to the owner or a client, or delivered
 * (LEDGER 4nt): no passing verdict beside every reference of its kind
 * that has pictures, for this subject and this very version. */
export async function marketingVisualProblems(s: Ops, client: string,
  want: MarketingVisualWant, evidence: MarketingVisualEvidence | undefined,
  at: string): Promise<string[]> {
  const all = await s.list(client, "job-visual-floor",
    (x) => x.kind === want.kind && x.subject === want.subject
      && x.version === want.version);
  if (!all.ok) return [`floor of the whole list: ${all.message}`];
  return marketingVisualShownProblems(all.records.map((r) => r.record),
    want, evidence ?? {}, at);
}

/** The visual floor gate of a document's move to the client: only a
 * document of a visual artifact is judged; others have none. */
export async function marketingVisualDocProblems(s: Ops, client: string,
  d: { artifact: string; version: number; key?: string | undefined },
  evidence: MarketingVisualEvidence | undefined): Promise<string[]> {
  const kind = marketingVisualKindOf(d.artifact);
  if (kind === null) return [];
  return marketingVisualProblems(s, client, { kind,
    subject: d.key ?? d.artifact, version: String(d.version) }, evidence,
  "put to the client for approval or release");
}

/** Files one verdict of the floor beside the whole reference list. It
 * must name every reference of the kind that has pictures, and every one
 * without as not seen: a verdict that leaves one out is refused. */
export function marketingFileVisualVerdict(env: MarketingJobEnv,
  v: MarketingVisualFiled): Promise<MarketingAnswer<object, string>> {
  marketingEnsureReferences({ evidence: true });
  const ok = MarketingVisualFiled.safeParse(v);
  if (!ok.success) {
    return Promise.resolve(marketingRefuse("bad-verdict",
      ok.error.issues.map((x) => x.message).join("; ")));
  }
  const gaps = marketingVisualCoverageProblems(v, env.evidence ?? {});
  if (gaps.length > 0) {
    return Promise.resolve(marketingRefuse("floor-coverage",
      gaps.join("; ")));
  }
  return env.store.transaction(v.client, async (tx) => {
    const put = await tx.create(v.client, "job-visual-floor", v);
    return put.ok ? marketingOk() : put;
  });
}
