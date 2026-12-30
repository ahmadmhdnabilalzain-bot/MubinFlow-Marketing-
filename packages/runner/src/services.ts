// The services of a job: the ids the product names, and the scope
// stored for a client's period.
import { readFileSync } from "node:fs";
import path from "node:path";
import type { MarketingTask } from "@payroll/contract";
import type { MarketingStoreOps } from "@payroll/marketing/marketing";

/** Every service id the product names (`org/services.json`). */
export function serviceIds(root: string): string[] {
  const all = JSON.parse(readFileSync(path.join(root, "org",
    "services.json"), "utf8")) as { services: { id: string }[] };
  return all.services.map((s) => s.id);
}

/** The services of a task's job: the scope stored for its client and
 * period. A scope that is not stored is an error, not "all". One case:
 * an intake talk turn comes before any scope, and takes the services of
 * the client's own intake chats. */
export function storedServices(
  store: Pick<MarketingStoreOps, "get" | "list">):
  (t: MarketingTask) => Promise<readonly string[]> {
  return async (t) => {
    const r = await store.get(t.client, "scope", t.period);
    if (r.ok) return r.record.inScope;
    if (t.step === "loop-talk-turn") {
      const chats = await store.list(t.client, "intake-chat");
      const own = chats.ok
        ? [...new Set(chats.records.map((c) => c.record.service))] : [];
      if (own.length > 0) return own;
    }
    throw new Error(`no scope stored for ${t.client} `
      + `${t.period}: ${r.message}`);
  };
}
