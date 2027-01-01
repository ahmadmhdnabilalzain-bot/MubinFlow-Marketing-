// The promoted products held by the stock record of the signed brief,
// read from the stored documents.
import { marketingStockHolds } from "@payroll/engine/marketing";
import type { StockHold } from "@payroll/engine/marketing";
import type { MarketingStoredDocument } from "@payroll/contract";
import { marketingRunning, type MarketingOrder } from "./client-orders";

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

/** The stock holds of what the orders running on the day promote, each
 * from its own papers and those of no order: a newer document of one
 * order never lifts another's hold, and an ended order's holds nothing.
 * A client with no order has all its papers. */
export function marketingStoredFactsOf(docs: readonly Doc[],
  orders: readonly MarketingOrder[], today: string):
  { stockHolds: StockHold[] } {
  const running = [...new Set(marketingRunning(orders, `${today}-1d`)
    .flatMap((o) => o.jobNumber ?? []))];
  const own = (job?: string) => docs.filter((d) =>
    d.jobNumber === undefined || d.jobNumber === job);
  const views = orders.length === 0 ? [docs]
    : running.length === 0 ? [own()] : running.map(own);
  const holds = new Map(views.flatMap(holdsOf).map((h) =>
    [`${h.product}/${h.why}`, h]));
  return { stockHolds: [...holds.values()] };
}
