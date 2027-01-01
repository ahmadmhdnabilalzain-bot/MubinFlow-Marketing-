// A still design signed before its piece had a plan holds no exported
// file, and none can be made after it: once the plan is signed the
// design is made anew, as the next version, and its maker exports.
import type { MarketingStoredDocument } from "@payroll/contract";
import type { MarketingStep } from "@payroll/engine/marketing";
import type { MarketingStoreOps } from "../ports";
import { marketingPieceIdFor } from "./piece-id";
import { marketingActsOf } from "./records-act";

type Doc = MarketingStoredDocument;
const SIGNED = ["signed-off", "released"];

/** The newest version of `artifact` for the piece `of` belongs to. */
const newest = (docs: readonly Doc[], artifact: string, of: Doc) =>
  docs.filter((d) => d.envelope.artifact === artifact && d.key === of.key
    && d.period === of.period && d.jobNumber === of.jobNumber)
    .sort((a, b) => a.envelope.version - b.envelope.version).at(-1);

async function exported(s: MarketingStoreOps, client: string, d: Doc) {
  const piece = await marketingPieceIdFor(s, client, d.key!,
    "design-deliverable", d.jobNumber ? { jobNumber: d.jobNumber }
      : undefined);
  return (await marketingActsOf(s, client, piece)).some((a) =>
    a.act.startsWith("export") && a.outcome === "done");
}

export async function marketingUnplannedStills(s: MarketingStoreOps,
  client: string, docs: readonly Doc[]): Promise<MarketingStep[]> {
  const out: MarketingStep[] = [];
  for (const d of docs) {
    const e = d.envelope;
    if (e.artifact !== "design-deliverable" || !d.key
      || !SIGNED.includes(e.status)
      || newest(docs, e.artifact, d) !== d
      || e.builtFrom.some((b) => b.artifact === "production-plan")) continue;
    const plan = newest(docs, "production-plan", d);
    if (!plan || !SIGNED.includes(plan.envelope.status)
      || await exported(s, client, d)) continue;
    out.push({ kind: "start", artifact: "design-deliverable",
      version: e.version + 1, key: d.key,
      ...(d.period === undefined ? {} : { period: d.period }),
      by: "graphic-designer" });
  }
  return out;
}
