// The order-wiring gates (LEDGER 4lm, 4lo): a document made only where
// its condition holds, a document that waits for payment, and the inputs
// a document cites when they exist. Read from the lifecycle data.
import type { MarketingArtifactId } from "@payroll/contract";
import type { MarketingLifecycleRow } from "./common";
import type { MarketingStartResult } from "./gates";
import { orderPaid, type OrderPayment } from "./pay-gate";

type Live = Map<string, { status: string }[]>;
type Facts = { conditions: readonly string[];
  order?: string | undefined; orders?: readonly OrderPayment[] | undefined;
  ownSite?: boolean | undefined };
type Row = Pick<MarketingLifecycleRow, "cites" | "onlyWhen" | "needsPaid">;

const no = (code: "not-applicable" | "unpaid", message: string):
  MarketingStartResult => ({ ok: false, code, message, missing: [],
  advice: [] });

/** A refusal when the order's own rule skips the document: one with an
 * `onlyWhen` is not made where its condition does not hold. */
export function marketingSkipRefusal(row: Row, f: Facts):
  MarketingStartResult | null {
  const w = row.onlyWhen;
  if (w !== undefined && !f.conditions.includes(w.whenId)) {
    return no("not-applicable", `skipped by rule: made only when ${w.when}`);
  }
  return null;
}

/** A refusal when the needs are met but the job's own order is not
 * paid (LEDGER 4lt): a document with `needsPaid` waits unless the job
 * is our own site. Another order's payment does not count. */
export function marketingPayRefusal(row: Row, f: Facts):
  MarketingStartResult | null {
  if (row.needsPaid !== true || f.ownSite === true) return null;
  const v = orderPaid(f.order, f.orders);
  return v.ok ? null : no("unpaid", `${v.reason}; the build waits`);
}

/** The inputs the document cites: those of its `cites` that exist. */
export function marketingCited(row: Row, live: Live):
  MarketingArtifactId[] {
  return (row.cites ?? []).filter((n) => (live.get(n.artifact) ?? [])
    .some((h) => n.status !== "signed-off"
      || ["signed-off", "released"].includes(h.status)))
    .map((n) => n.artifact);
}
