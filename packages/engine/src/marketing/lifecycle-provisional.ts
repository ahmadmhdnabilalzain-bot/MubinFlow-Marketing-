// What the assumed path holds back. A document that rests on a value
// the agency assumed may be written and shown to the client as
// provisional; it is never released to the client as final, and a
// piece built on it is not published and no money is spent until the
// client confirms or replaces each assumption. A document that
// promotes a product out of stock is held. When an answer comes, the
// documents that rested on it are made again.
import type { MarketingArtifactId } from "@payroll/contract";
import { marketingCatalogueEntry } from "./common";
import { marketingProvisionalFor } from "./brief-assumed";
import { marketingSameField } from "./brief-standing";
import { MARKETING_STOCK_HELD, marketingStockWhy } from "./brief-stock";
import type { StockHold } from "./brief-stock";
import type { MarketingBlocked, MarketingStep } from "./lifecycle-moves";

/** A live document as this reads it. */
export type ProvisionalDoc = {
  artifact: MarketingArtifactId; version: number; status: string;
  period?: string | undefined; key?: string | undefined;
  /** The assumed fields the document was written on. */
  provisional?: readonly string[] | undefined;
};

/** The facts this reads: the brief's assumed fields, the stock holds. */
export type ProvisionalFacts = {
  briefAssumed?: readonly string[] | undefined;
  stockHolds?: readonly StockHold[] | undefined;
};

const FINAL: readonly string[] = ["release", "client-approve"];
const DONE = ["signed-off", "released"];
const same = (s: MarketingStep, d: ProvisionalDoc) =>
  d.artifact === s.artifact && d.version === s.version
  && d.period === s.period && d.key === s.key;

/** The next version of each document written on an assumption that
 * has since been confirmed or replaced (it no longer stands as one). */
export function marketingProvisionalReopens(live: readonly ProvisionalDoc[],
  assumed: readonly string[]): MarketingStep[] {
  return live.flatMap((d) => {
    const e = marketingCatalogueEntry(d.artifact);
    const answered = (d.provisional ?? []).some((f) =>
      !assumed.some((a) => marketingSameField(a, f)));
    if (!e || !DONE.includes(d.status) || !answered) return [];
    return [{ kind: "start" as const, artifact: d.artifact,
      version: d.version + 1, ...(d.period === undefined ? {}
        : { period: d.period }), ...(d.key === undefined ? {}
        : { key: d.key }), by: e.producer }];
  });
}

function held(s: MarketingStep, fields: string[], why: string):
  MarketingBlocked {
  return { artifact: s.artifact, version: s.version,
    ...(s.period === undefined ? {} : { period: s.period }),
    ...(s.key === undefined ? {} : { key: s.key }), fields, why };
}

/** Each step, kept, marked provisional, or held with its reason. */
export function marketingHoldProvisional(steps: readonly MarketingStep[],
  live: readonly ProvisionalDoc[], f: ProvisionalFacts):
  { steps: MarketingStep[]; blocked: MarketingBlocked[] } {
  const out: MarketingStep[] = [];
  const blocked: MarketingBlocked[] = [];
  const assumed = f.briefAssumed ?? [];
  const stock = f.stockHolds ?? [];
  for (const s of steps) {
    const doc = live.find((d) => same(s, d));
    const rests = marketingProvisionalFor(s.artifact, assumed);
    const wrote = (doc?.provisional ?? []).filter((x) =>
      assumed.some((a) => marketingSameField(a, x)));
    const stuck = [...new Set([...rests, ...wrote])];
    if (stock.length > 0 && MARKETING_STOCK_HELD.includes(s.artifact)) {
      blocked.push(held(s, [], marketingStockWhy(stock)));
    } else if (stuck.length > 0 && FINAL.includes(s.kind)) {
      blocked.push(held(s, stuck, "Provisional: it rests on an assumption "
        + "the client has not confirmed (" + stuck.join(", ") + "). It is "
        + "not released as final, and nothing is published or spent on it."));
    } else {
      out.push(stuck.length > 0 && s.kind !== "review"
        && s.kind !== "sign-off" ? { ...s, provisional: stuck } : s);
    }
  }
  return { steps: out, blocked };
}
