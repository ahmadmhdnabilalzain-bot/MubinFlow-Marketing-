// The one choice of a stored document, for every reader: the run's
// order's (or one of no order, never another's), then the one of its step,
// key and period, then the latest period not after its own, then the
// highest version.
import type { MarketingStoredDocument } from "@payroll/contract";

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
  return ofOrder(rows, at.jobNumber).sort((a, b) => rank(b) - rank(a)
    || (b.record.period ?? "").localeCompare(a.record.period ?? "")
    || b.record.envelope.version - a.record.envelope.version)[0] ?? null;
}
