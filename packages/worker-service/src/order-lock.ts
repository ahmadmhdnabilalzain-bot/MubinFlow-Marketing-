// One holder at a time for one order, so that the tick and a client's
// act never write over each other. In one process the holders queue;
// across processes a lease is kept in the records, renewed while held,
// and passed over once its holder has died.
import { randomUUID } from "node:crypto";
import type { ServiceRecords } from "./records";

const LOCKS = "order-lock";
type Lease = { owner: string; until: number };
export type LockOptions = { ttlMs?: number;
  /** False leaves only the lease in the records (tests). */
  local?: boolean };

const queues = new WeakMap<ServiceRecords, Map<string, Promise<void>>>();

/** Runs `fn` after whoever holds this key in this process. */
async function queued<T>(records: ServiceRecords, key: string,
  fn: () => Promise<T>): Promise<T> {
  const of = queues.get(records) ?? queues.set(records, new Map())
    .get(records)!;
  const before = of.get(key) ?? Promise.resolve();
  let done!: () => void;
  const mine = new Promise<void>((f) => { done = f; });
  of.set(key, before.then(() => mine));
  await before;
  try { return await fn(); } finally { done(); }
}

/** Null when `wait` is false and another holds it. */
async function leased<T>(records: ServiceRecords, key: string,
  fn: () => Promise<T>, ttlMs: number, wait: boolean):
Promise<{ value: T } | null> {
  // a store that cannot change a record in one step has one process
  if (!records.change) return { value: await fn() };
  const owner = randomUUID();
  const take = () => records.change!<Lease>(LOCKS, key, (held) =>
    held && held.owner !== owner && held.until > Date.now() ? undefined
      : { owner, until: Date.now() + ttlMs });
  while ((await take())?.owner !== owner) {
    if (!wait) return null;
    await new Promise((f) => setTimeout(f, 10));
  }
  const beat = setInterval(() => { void take().catch(() => undefined); },
    ttlMs / 3);
  try { return { value: await fn() }; } finally {
    clearInterval(beat);
    await records.change<Lease>(LOCKS, key, (held) =>
      held?.owner === owner ? { owner: "", until: 0 } : undefined);
  }
}

export function withOrderLock<T>(records: ServiceRecords, key: string,
  fn: () => Promise<T>, o: LockOptions = {}): Promise<T> {
  const run = async () =>
    (await leased(records, key, fn, o.ttlMs ?? 30_000, true))!.value;
  return o.local === false ? run() : queued(records, key, run);
}

/** Runs `fn` only if no one holds the key now, without waiting. */
export function tryOrderLock<T>(records: ServiceRecords, key: string,
  fn: () => Promise<T>, o: LockOptions = {}):
Promise<{ value: T } | null> {
  return leased(records, key, fn, o.ttlMs ?? 30_000, false);
}
