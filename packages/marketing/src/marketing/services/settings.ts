// The operator's settings, as the Store keeps them: the highest
// version of the record held under one holder id.
import type { MarketingOperatorSettings } from "@payroll/contract";
import type { MarketingStore } from "../ports";
import type { MarketingSettingsReader } from "./meter-types";

/** A reader of the stored settings; `fallback` is used while none is
 * stored. */
export function marketingStoredSettings(
  store: Pick<MarketingStore, "list">, holder: string,
  fallback: MarketingOperatorSettings,
): MarketingSettingsReader {
  return async () => {
    const l = await store.list(holder, "operator-settings");
    const top = l.ok ? l.records.map((r) => r.record)
      .sort((a, b) => a.version - b.version).pop() : undefined;
    return top ? top.settings : fallback;
  };
}
