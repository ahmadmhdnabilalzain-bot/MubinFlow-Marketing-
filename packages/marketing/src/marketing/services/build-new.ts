// Whether a site judged after a ruling is really new: the code hands the
// reviewer the built folder and records its content hash beside the
// verdict. Acted needs a hash unlike every one judged before the ruling.
import { marketingTalkDue } from "@payroll/engine/marketing";
import type { MarketingStore } from "../ports";

const BUILD = "build ";
export const marketingBuildRef = (hash: string) => `${BUILD}${hash}`;

/** The hashes of the builds judged on this job, up to `until`. */
export async function marketingBuildsJudged(
  store: Pick<MarketingStore, "list">, client: string, job: string,
  until?: string): Promise<string[] | null> {
  const l = await store.list(client, "job-history", (e) =>
    e.jobNumber === job && e.kind === "adjustment"
    && e.ref?.startsWith(BUILD) === true
    && (until === undefined || e.at <= until));
  return l.ok
    ? l.records.map((r) => (r.record.ref ?? "").slice(BUILD.length)) : null;
}

/** Why a pass of this build cannot be acted on, or null: where no
 * ruling stands against the change, or the build is new. */
export async function marketingBuildUnproven(store: MarketingStore,
  client: string, job: string, talk: string, handed?: string):
  Promise<string | null> {
  const t = await store.get(client, "consult", talk);
  if (!t.ok || t.record.stands !== false
    || t.record.acted !== undefined) return null;
  // a pass is no way round a side that has not taken the ruling
  if (t.record.state !== "confirmed") {
    return "the ruling is not confirmed by both sides yet";
  }
  if (!marketingTalkDue(t.record)) return null;
  const ruled = t.record.turns.filter((x) => x.kind === "ruling").at(-1);
  const before = await marketingBuildsJudged(store, client, job, ruled?.at);
  if (handed === undefined || !before?.length) {
    return "no build was handed to the reviewer to compare";
  }
  return before.includes(handed)
    ? "the build is the one ruled against: its content has not changed"
    : null;
}
