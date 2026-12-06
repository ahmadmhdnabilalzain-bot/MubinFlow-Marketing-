// The regulated-sector table, read from the Store: the latest version
// held for the client. Nothing is kept here; with none, every licence
// answers unsure.
import type { MarketingRegulatedSectors } from "@payroll/contract";
import { marketingIntakeWithin } from "./intake-time";
import type {
  MarketingIntakePorts, MarketingIntakeSettings,
} from "./intake-types";

/** The latest table record, or null when none can be read in time. */
export function marketingIntakeTable(
  ports: MarketingIntakePorts, s: MarketingIntakeSettings, client: string,
): Promise<MarketingRegulatedSectors | null> {
  return marketingIntakeWithin(s.tableTimeoutMs, async () => {
    const l = await ports.store.list(client, "regulated-sectors");
    if (!l.ok) return null;
    const top = l.records.map((r) => r.record)
      .sort((a, b) => a.version - b.version).pop();
    return top ?? null;
  }, null);
}
