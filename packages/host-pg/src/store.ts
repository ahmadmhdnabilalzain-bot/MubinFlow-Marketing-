// The Store on PostgreSQL. The decisions are the in-memory Store's;
// the rows and the locks are the database's. One client's writers take
// one advisory lock for that client, so they wait for each other and
// for nobody else. A transaction is one database transaction: the
// step's writes are kept all together or not at all, a step that runs
// too long is undone, and a handle used after the transaction is dead.
import { AsyncLocalStorage } from "node:async_hooks";
import {
  marketingGuard, marketingOk, marketingRefuse, marketingRowsKept,
  type MarketingClock,
  type MarketingStore, type MarketingStoreOps,
} from "@payroll/marketing/marketing";
import { isClient } from "./rules";
import { acrossClients, forClient } from "./scope";
import { Rollback, type SqlQuery, type SqlRunner } from "./sql";
import { S } from "./stmts";
import { pgStoreCoord } from "./store-coord";
import { pgStoreOps, type Exec } from "./store-ops";

/** What a caller may choose for the Store. */
export type PgStoreOptions = {
  /** The Clock leases and invoice numbers read. */
  clock: MarketingClock;
  /** Longest a transaction step may run, in milliseconds. */
  transactionMs?: number;
};

const TIMED_OUT = Symbol("timed-out");
const THREW = Symbol("threw");

/** Makes the Store over a database whose schema is applied. */
export function pgStore(db: SqlRunner, o: PgStoreOptions): MarketingStore {
  const limit = o.transactionMs ?? 5000;
  const inside = new AsyncLocalStorage<true>();
  const write: Exec = (client, fn) => db.transaction(async (tx) => {
    const c = forClient(tx, client);
    await c.run(S.lockStore);
    return fn(c);
  });
  const read: Exec = (client, fn) => fn(forClient(db, client));
  const plain = pgStoreOps({ write, read });
  const refuse = () => marketingRefuse("reentrant",
    "a step must use its own handle, not the store");
  const guarded = Object.fromEntries(Object.entries(plain).map(
    ([name, op]) => [name, (...a: unknown[]) => inside.getStore()
      ? Promise.resolve(refuse())
      : (op as (...x: unknown[]) => Promise<unknown>)(...a)],
  )) as unknown as MarketingStoreOps;
  const store: MarketingStore = marketingGuard({
    ...guarded, ...pgStoreCoord(db, o.clock),
    transaction: (client, step) => {
      if (inside.getStore()) return Promise.resolve(refuse());
      if (typeof step !== "function" || !isClient(client)) {
        return Promise.resolve(marketingRefuse("transaction-failed",
          "a client and a step are needed"));
      }
      return marketingRowsKept(() => store, () => db.transaction(
        (tx) => run(tx, client, step, inside, limit)));
    },
    operatorViewClientIds: async () => marketingOk({
      clients: (await acrossClients(db).run(S.operatorClients)).rows
        .map((r) => String(r.client)) }),
  }, "invalid-record");
  return store;
}

type Step = Parameters<MarketingStore["transaction"]>[1];

async function run(tx: SqlQuery, client: string, step: Step,
  inside: AsyncLocalStorage<true>, limit: number) {
  const c = forClient(tx, client);
  await c.run(S.lockStore);
  let open = true;
  const handle = pgStoreOps({ write: (_c, fn) => fn(forClient(tx, _c)),
    read: (_c, fn) => fn(forClient(tx, _c)) }, client, () => open);
  let timer: ReturnType<typeof setTimeout> | undefined;
  const clock = new Promise<typeof TIMED_OUT>((res) => {
    timer = setTimeout(() => res(TIMED_OUT), limit);
  });
  const work = inside.run(true, () => Promise.resolve()
    .then(() => step(handle)).catch(() => THREW));
  try {
    const r = await Promise.race([work, clock]);
    open = false;
    if (r === TIMED_OUT) {
      throw new Rollback(marketingRefuse("transaction-timeout",
        "the step ran too long; nothing was kept"));
    }
    if (r === THREW || typeof r !== "object" || r === null
      || typeof (r as { ok?: unknown }).ok !== "boolean") {
      throw new Rollback(marketingRefuse("transaction-failed",
        "the step failed; nothing was kept"));
    }
    if (!(r as { ok: boolean }).ok) throw new Rollback(r);
    return r as never;
  } finally {
    open = false;
    clearTimeout(timer);
  }
}
