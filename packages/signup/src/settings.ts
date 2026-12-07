// The study fee: a setting of the operator's record, kept in the
// Store. None (the default) means the study starts at sign-up.
import type { MarketingStore } from "@payroll/marketing/marketing";
import { toFils } from "./money";

/** The fee in fils, or null when none is set. `holder` is the
 * operator's own client id, under which the settings are kept. */
export function storeStudyFee(store: MarketingStore, holder: string):
() => Promise<number | null> {
  return async () => {
    const l = await store.list(holder, "operator-settings");
    if (!l.ok) return null;
    const top = l.records.map((r) => r.record)
      .sort((a, b) => a.version - b.version).pop();
    const fee = top?.settings.studyFee;
    return fee ? toFils(fee) : null;
  };
}
