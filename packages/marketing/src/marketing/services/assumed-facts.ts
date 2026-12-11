// What the assumed path asks of the stored documents: the brief's
// assumed fields, the promoted products held by the stock record, and
// the assumed fields a document was written on.
import {
  marketingBriefAssumed, marketingStockHolds,
} from "@payroll/engine/marketing";
import type { StockHold } from "@payroll/engine/marketing";
import type { MarketingStoredDocument } from "@payroll/contract";

type Doc = MarketingStoredDocument;
const SIGNED = ["signed-off", "released"];

function latest(docs: readonly Doc[], id: string,
  signed: boolean): Doc | undefined {
  return docs.filter((d) => d.envelope.artifact === id
    && (!signed || SIGNED.includes(d.envelope.status)))
    .sort((a, b) => b.envelope.version - a.envelope.version)[0];
}

const list = (v: unknown): string[] => Array.isArray(v)
  ? v.filter((x): x is string => typeof x === "string") : [];

const at = (body: unknown, a: string, b: string): unknown => {
  const x = (body as Record<string, Record<string, unknown> | undefined>)[a];
  return x?.[b];
};

/** The products the current plan and build promote. */
function promotedOf(docs: readonly Doc[]): string[] {
  const plan = latest(docs, "paid-media-plan", false);
  const build = latest(docs, "campaign-build", false);
  return [...new Set([
    ...list(plan === undefined ? [] : at(plan.body, "creativeAndOffer",
      "promotedProducts")),
    ...list(build === undefined ? [] : at(build.body, "campaignTable",
      "promotedProducts"))])];
}

/** The assumed fields of the latest signed brief, and the stock holds
 * of what the plan and the build promote. */
export function marketingAssumedFactsOf(docs: readonly Doc[]):
  { briefAssumed: string[]; stockHolds: StockHold[] } {
  const brief = latest(docs, "client-brief", true);
  if (brief === undefined) return { briefAssumed: [], stockHolds: [] };
  return { briefAssumed: marketingBriefAssumed(brief.body)
    .map((a) => a.field),
  stockHolds: marketingStockHolds(brief.body, promotedOf(docs)) };
}

/** The assumed fields a stored document was written on. */
export function marketingProvisionalOf(d: Doc): string[] {
  return (d.envelope.provisional ?? []).map((p) => p.field);
}
