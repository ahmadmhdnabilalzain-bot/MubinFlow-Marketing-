// The one choice of a stored document, for every reader. A run of an
// order takes its own order's, else one of no order. A run with no order
// takes the only order's; where several have one, it takes none. A plan
// of a week or a month is its own period's; a record is the latest up to
// the task's period. Then: the one of its step, key and period, its own
// period, the latest before it, the highest version.
import type { MarketingStoredDocument } from "@payroll/contract";
import { marketingLifecycleRow } from "@payroll/engine/marketing";

export type MarketingDocAt = { artifact: string;
  period?: string | undefined; key?: string | undefined;
  jobNumber?: string | undefined };

type Row = { record: MarketingStoredDocument };

/** The orders that hold one of these, where a run with no order cannot
 * choose among them: two or more, else none. */
export function marketingOrdersAsked<T extends Row>(rows: readonly T[],
  at: MarketingDocAt): string[] {
  if (at.jobNumber !== undefined) return [];
  const of = [...new Set(rows.filter(inPeriod(at))
    .flatMap((r) => r.record.jobNumber ?? []))].sort();
  return of.length > 1 ? of : [];
}

const inPeriod = (at: MarketingDocAt) => ({ record: d }: Row) => {
  const holds = marketingLifecycleRow(d.envelope.artifact)?.holds;
  if (!holds || at.period === undefined || d.period === undefined) {
    return true;
  }
  return holds === "plan" ? d.period === at.period : d.period <= at.period;
};

function ofOrder<T extends Row>(rows: readonly T[], job?: string): T[] {
  if (job === undefined) return [...rows];
  const at = (j?: string) => rows.filter((r) => r.record.jobNumber === j);
  const own = at(job);
  return own.length > 0 ? own : at(undefined);
}

export function marketingPickDoc<T extends Row>(rows: readonly T[],
  at: MarketingDocAt): T | null {
  const rank = ({ record: d }: T) => {
    const keyed = d.envelope.artifact === at.artifact
      || at.key !== undefined;
    if (keyed && d.key === at.key && d.period === at.period) return 3;
    if (d.period === at.period || d.period === undefined) return 2;
    return at.period !== undefined && d.period < at.period ? 1 : 0;
  };
  if (marketingOrdersAsked(rows, at).length > 0) return null;
  return ofOrder(rows.filter(inPeriod(at)), at.jobNumber).sort((a, b) =>
    rank(b) - rank(a)
    || (b.record.period ?? "").localeCompare(a.record.period ?? "")
    || b.record.envelope.version - a.record.envelope.version)[0] ?? null;
}
