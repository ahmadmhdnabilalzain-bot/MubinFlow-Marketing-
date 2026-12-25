// What the stored documents say of stock: the promoted products held by
// the signed brief's stock record.
import {
  marketingStockHolds,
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

/** The stock holds of what the plan and the build promote, read
 * against the latest signed brief. */
export function marketingStockFactsOf(docs: readonly Doc[]):
  { stockHolds: StockHold[] } {
  const brief = latest(docs, "client-brief", true);
  return { stockHolds: brief === undefined ? []
    : marketingStockHolds(brief.body, promotedOf(docs)) };
}
