// The promoted products held by the stock record of the signed brief,
// read from the stored documents.
import { marketingStockHolds } from "@payroll/engine/marketing";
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

/** One order's stock holds: its own documents and those of none. */
function holdsOf(docs: readonly Doc[]): StockHold[] {
  const brief = latest(docs, "client-brief", true);
  return brief === undefined ? []
    : marketingStockHolds(brief.body, promotedOf(docs));
}

/** The stock holds of what each order's plan and build promote: a newer
 * document of one order never lifts another's hold. */
export function marketingStoredFactsOf(docs: readonly Doc[]):
  { stockHolds: StockHold[] } {
  const jobs = [...new Set(docs.flatMap((d) => d.jobNumber ?? []))];
  const views = jobs.length < 2 ? [docs] : jobs.map((job) => docs.filter(
    (d) => d.jobNumber === undefined || d.jobNumber === job));
  const holds = new Map(views.flatMap(holdsOf).map((h) =>
    [`${h.product}/${h.why}`, h]));
  return { stockHolds: [...holds.values()] };
}
