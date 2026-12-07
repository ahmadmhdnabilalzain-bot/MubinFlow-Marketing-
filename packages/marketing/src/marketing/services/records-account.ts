// What the work that makes no piece costs, from the cost entries of the
// agents' runs: the study of a client (brief, dossier, the assessments,
// win plan and recommendation) and each month of account work (reviews,
// sign-offs, calendars, reports). Dollar costs are millionths of a
// dollar. These sums are the operator's, never shown to a client.
import type { MarketingStoreOps } from "../ports";

/** The documents the study is made of. */
export const MARKETING_STUDY_ARTIFACTS = ["client-brief",
  "research-dossier", "win-plan", "agency-recommendation"] as const;

/** Whether a document belongs to the study. */
export const marketingIsStudy = (artifact: string | undefined) =>
  artifact !== undefined && (artifact.startsWith("assessment-")
    || (MARKETING_STUDY_ARTIFACTS as readonly string[])
      .includes(artifact));

export type MarketingAccountCosts = {
  client: string;
  /** The study: the agents' cost, in all and by document. */
  study: { total: number; byDocument: Record<string, number> };
  /** Each month of account work, apart from the study and from any
   * piece's own agents' cost. */
  months: { period: string; total: number }[];
  /** Agent runs whose cost entry names no document (kept in the month
   * they were recorded). */
  unlinked: number;
  runs: number;
};

/** One client's study cost and monthly account cost, from the run
 * entries of the store. A run linked to a piece is that piece's cost,
 * not the account's. */
export async function marketingAccountCosts(ops: MarketingStoreOps,
  client: string): Promise<MarketingAccountCosts> {
  const l = await ops.list(client, "cost-entry",
    (e) => e.source.type === "run");
  const rows = l.ok ? l.records.map((r) => r.record) : [];
  const byDocument: Record<string, number> = {};
  const months = new Map<string, number>();
  let study = 0; let unlinked = 0;
  for (const e of rows) {
    if (e.piece !== undefined) continue;
    if (e.artifact === undefined) unlinked += 1;
    if (marketingIsStudy(e.artifact)) {
      study += e.cost;
      byDocument[e.artifact!] = (byDocument[e.artifact!] ?? 0) + e.cost;
    } else months.set(e.period, (months.get(e.period) ?? 0) + e.cost);
  }
  return { client, study: { total: study, byDocument },
    months: [...months].map(([period, total]) => ({ period, total }))
      .sort((a, b) => a.period.localeCompare(b.period)),
    unlinked, runs: rows.length };
}
