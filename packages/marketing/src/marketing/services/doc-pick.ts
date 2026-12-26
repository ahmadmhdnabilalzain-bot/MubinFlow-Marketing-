// The one choice of a stored document, for every reader. A run of an
// order takes its own order's, else one of no order. A plan of a month
// or a week is its own month's: never a neighbour's. Then: the one of
// its step, key and period, its own period, the latest before it, the
// highest version.
import type { MarketingStoredDocument } from "@payroll/contract";
import { marketingLifecycleRow } from "@payroll/engine/marketing";

export type MarketingDocAt = { artifact: string;
  period?: string | undefined; key?: string | undefined;
  jobNumber?: string | undefined };

type Row = { record: MarketingStoredDocument };

function ofOrder<T extends Row>(rows: readonly T[], job?: string): T[] {
  const at = (j?: string) => rows.filter((r) => r.record.jobNumber === j);
  if (job === undefined) return [...rows];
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
  const ofMonth = ({ record: d }: T) => {
    const cadence = marketingLifecycleRow(d.envelope.artifact)?.cadence;
    return at.period === undefined || d.period === undefined
      || d.period === at.period
      || (cadence !== "monthly" && cadence !== "weekly");
  };
  return ofOrder(rows, at.jobNumber).filter(ofMonth).sort((a, b) =>
    rank(b) - rank(a)
    || (b.record.period ?? "").localeCompare(a.record.period ?? "")
    || b.record.envelope.version - a.record.envelope.version)[0] ?? null;
}
