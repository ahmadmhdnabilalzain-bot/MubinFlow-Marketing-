// A compare-and-swap over one ledger record: read it with its version,
// change its steps, write it back only if the version still stands, and
// try again if another process wrote first. It is how a counter or a
// set of items lives in one record, so that a read is one `get` by key
// (a bounded read) and never a scan of the client's ledger.
import type { MarketingConnectorLedger } from "@payroll/contract";
import {
  marketingLedgerId, type MarketingStoreOps,
} from "@payroll/marketing/marketing";

export type Steps = Record<string, string>;
type Outcome = NonNullable<MarketingConnectorLedger["outcome"]>;

/** Changes the steps of the record `key`; `change` answers the new
 * steps, or null to leave the record as it is. Says whether it wrote. */
export async function update(store: MarketingStoreOps, now: () => string,
  client: string, key: string, op: string,
  change: (steps: Steps) => Steps | null): Promise<boolean> {
  const id = marketingLedgerId(key);
  for (let i = 0; i < 12; i++) {
    const seen = await store.get(client, "connector-ledger", id);
    const next = change(seen.ok ? { ...seen.record.steps } : {});
    if (next === null) return false;
    const at = now();
    const done = seen.ok
      ? await store.replace(client, "connector-ledger", { ...seen.record,
        steps: next, updatedAt: at }, seen.version)
      : await store.create(client, "connector-ledger", { id, client, key,
        shape: "-", op, steps: next, claimedAt: at, updatedAt: at });
    if (done.ok) return true;
    if (done.code !== "exists" && done.code !== "version-mismatch") {
      throw new Error(`the ledger could not be kept: ${done.code}`);
    }
  }
  throw new Error("the ledger could not be kept: contention");
}

/** The steps of the record `key`, or none. */
export async function read(store: MarketingStoreOps, client: string,
  key: string): Promise<Steps> {
  const r = await store.get(client, "connector-ledger",
    marketingLedgerId(key));
  return r.ok ? r.record.steps : {};
}

/** Keeps the final answer on the record `key`, its steps untouched. */
export async function close(store: MarketingStoreOps, now: () => string,
  client: string, key: string, outcome: Outcome): Promise<void> {
  const id = marketingLedgerId(key);
  for (let i = 0; i < 12; i++) {
    const seen = await store.get(client, "connector-ledger", id);
    if (!seen.ok) throw new Error("the ledger could not be read");
    const done = await store.replace(client, "connector-ledger",
      { ...seen.record, outcome, updatedAt: now() }, seen.version);
    if (done.ok) return;
    if (done.code !== "version-mismatch") {
      throw new Error(`the ledger could not be kept: ${done.code}`);
    }
  }
  throw new Error("the ledger could not be kept: contention");
}
