// A support matter answered: its entry, its help ticket and every row
// about it close together, however it was answered.
import type { MarketingSupportEntry } from "@payroll/contract";
import type { MarketingStore } from "../ports/store";
import { marketingSupportClose } from "./support-matter";
import { marketingHeldOver } from "./talks-held";

/** The rows of a promise on an entry: half way, and the day passed. */
export const marketingSupportRowOf = (row: "wait" | "person",
  entry: string) => `support ${row} ${entry}`;

/** Closes all of an answered matter; safe to run again. */
export async function marketingSupportSettled(store: MarketingStore,
  e: MarketingSupportEntry, at: string): Promise<boolean> {
  for (const row of ["wait", "person"] as const) {
    if (!await marketingHeldOver(store, e.client,
      marketingSupportRowOf(row, e.id), "answered", at)) return false;
  }
  if (!await marketingSupportClose({ store, now: () => at }, e)) {
    return false;
  }
  if (e.ticket) {
    const t = await store.get(e.client, "help-ticket", e.ticket);
    if (t.ok && t.record.state === "open" && !(await store.replace(e.client,
      "help-ticket", { ...t.record, state: "closed" }, t.version)).ok) {
      return false;
    }
  }
  const now = await store.get(e.client, "support-entry", e.id);
  if (!now.ok || now.record.state === "closed") return now.ok;
  return (await store.replace(e.client, "support-entry",
    { ...now.record, state: "closed" }, now.version)).ok;
}
