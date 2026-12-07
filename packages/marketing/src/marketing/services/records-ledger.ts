// A connector's ledger kept in the Store: what each idempotency key
// has done, so a writing call acts once across restarts and hosts.
// A key is claimed by creating its record, which the Store refuses
// to do twice.
import { createHash } from "node:crypto";
import type { MarketingConnectorLedger } from "@payroll/contract";
import type { MarketingStoreOps } from "../ports";

/** An entry as a connector keeps it. */
export type LedgerEntry = {
  shape: string; op: string; steps: Record<string, string>;
  outcome?: MarketingConnectorLedger["outcome"];
  /** The holder and the end of its lease (ms since the epoch). */
  owner?: string; until?: number;
};

/** The record id of a key: its SHA-256, so any key is a safe key. */
export const marketingLedgerId = (key: string) =>
  createHash("sha256").update(key).digest("hex");

/** The ledger a connector can be given in place of its memory one. */
export type MarketingStoreLedger = {
  get(client: string, key: string): Promise<LedgerEntry | undefined>;
  put(client: string, key: string, e: LedgerEntry): Promise<void>;
  /** Takes a key: `claimed` is true for the one caller that made it;
   * every other caller gets the entry as it stands. */
  claim(client: string, key: string, shape: string, op: string):
    Promise<{ claimed: boolean; entry: LedgerEntry }>;
  /** Takes a key with a lease, in one conditional write: stored if
   * absent; refused if an entry has an outcome, or a lease held by
   * another owner that has not passed at `now`; a lapsed lease is
   * taken over with its steps kept. `mine` is true for the holder. */
  lease(client: string, key: string, e: LedgerEntry, now: number):
    Promise<{ mine: boolean; entry: LedgerEntry }>;
};

const entryOf = (r: MarketingConnectorLedger): LedgerEntry => ({
  shape: r.shape, op: r.op, steps: { ...r.steps },
  ...(r.outcome ? { outcome: r.outcome } : {}),
  ...(r.owner ? { owner: r.owner } : {}),
  ...(r.until !== undefined ? { until: r.until } : {}),
});

/** A ledger over the Store, with the time from `now`. */
export function marketingStoreLedger(store: MarketingStoreOps,
  now: () => string = () => new Date().toISOString()):
  MarketingStoreLedger {
  const make = (client: string, key: string, e: LedgerEntry) => ({
    id: marketingLedgerId(key), client, key, shape: e.shape, op: e.op,
    steps: e.steps, ...(e.outcome ? { outcome: e.outcome } : {}),
    ...(e.owner ? { owner: e.owner } : {}),
    ...(e.until !== undefined ? { until: e.until } : {}),
    claimedAt: now(), updatedAt: now(),
  });
  const read = async (client: string, key: string) =>
    store.get(client, "connector-ledger", marketingLedgerId(key));
  const put = async (client: string, key: string, e: LedgerEntry) => {
    for (let i = 0; i < 5; i++) {
      const old = await read(client, key);
      const { owner: _o, until: _u, ...kept } = old.ok ? old.record
        : make(client, key, e);
      const rec = old.ok ? { ...kept, shape: e.shape, op: e.op,
        steps: e.steps, updatedAt: now(),
        ...(e.outcome ? { outcome: e.outcome } : {}),
        ...(e.owner ? { owner: e.owner } : {}),
        ...(e.until !== undefined ? { until: e.until } : {}) }
        : make(client, key, e);
      const done = old.ok
        ? await store.replace(client, "connector-ledger", rec, old.version)
        : await store.create(client, "connector-ledger", rec);
      if (done.ok) return;
      if (done.code !== "exists" && done.code !== "version-mismatch") {
        throw new Error(`the ledger could not be kept: ${done.code}`);
      }
    }
    throw new Error("the ledger could not be kept: contention");
  };
  return {
    get: async (client, key) => {
      const r = await read(client, key);
      return r.ok ? entryOf(r.record) : undefined;
    },
    put,
    lease: async (client, key, e, at) => {
      for (let i = 0; i < 5; i++) {
        const made = await store.create(client, "connector-ledger",
          make(client, key, e));
        if (made.ok) return { mine: true, entry: e };
        if (made.code !== "exists") throw new Error(
          `the ledger could not be kept: ${made.code}`);
        const seen = await read(client, key);
        if (!seen.ok) throw new Error("the ledger could not be read");
        const have = entryOf(seen.record);
        const held = have.until !== undefined && have.until > at
          && have.owner !== undefined && have.owner !== e.owner;
        if (have.outcome || held) return { mine: false, entry: have };
        const won = await store.replace(client, "connector-ledger",
          { ...seen.record, ...(e.owner ? { owner: e.owner } : {}),
            ...(e.until !== undefined ? { until: e.until } : {}),
            updatedAt: now() }, seen.version);
        if (won.ok) return { mine: true, entry: { ...have,
          ...(e.owner ? { owner: e.owner } : {}),
          ...(e.until !== undefined ? { until: e.until } : {}) } };
        if (won.code !== "version-mismatch") throw new Error(
          `the ledger could not be kept: ${won.code}`);
      }
      throw new Error("the ledger could not be kept: contention");
    },
    claim: async (client, key, shape, op) => {
      const e: LedgerEntry = { shape, op, steps: {} };
      const made = await store.create(client, "connector-ledger",
        make(client, key, e));
      if (made.ok) return { claimed: true, entry: e };
      const seen = await read(client, key);
      if (!seen.ok) throw new Error("the ledger could not be read");
      return { claimed: false, entry: entryOf(seen.record) };
    },
  };
}
