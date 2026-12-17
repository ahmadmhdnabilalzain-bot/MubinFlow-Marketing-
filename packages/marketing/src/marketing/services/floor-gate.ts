// The floor verdicts of a job, filed and read (LEDGER 4mg, 4lo): the
// gate before the client's final approval. A page is shown to the client
// for approval only when the build's version has a floor verdict that
// passed; a verdict is filed once, round after round, and the rounds
// run one by one. Nothing here judges: the judge and the comparison are
// elsewhere, and a filed verdict is checked against its own scores.
import {
  MarketingFloorFiled, marketingFloorKey, marketingFloorRoundProblems,
  marketingFloorShownProblems, type MarketingJobBy,
} from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingAnswer,
} from "../ports/common";
import type { MarketingStore, MarketingStoreOps } from "../ports/store";
import { marketingLogIn, type MarketingJobEnv } from "./job";

/** Files one verdict of the floor gate on a job, in order. */
export function marketingFileFloorVerdict(env: MarketingJobEnv,
  by: MarketingJobBy, v: MarketingFloorFiled):
  Promise<MarketingAnswer<object, string>> {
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
