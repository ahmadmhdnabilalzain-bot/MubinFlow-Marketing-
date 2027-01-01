// The in-memory Store: records by client, version checks, unique
// keys, a lease on due actions, and all-or-nothing transactions.
// Each client has its own lock, so one client's transaction never
// holds another's calls. A transaction has a time limit, a handle is
// dead after its transaction, and a step that calls the outer store
// is refused rather than left to wait on itself.
import type { MarketingOrderYes } from "../ports/built-from-rule";
import { AsyncLocalStorage } from "node:async_hooks";
import { MarketingClientId } from "@payroll/contract";
import {
  marketingGuard, marketingOk, marketingRefuse, marketingRowsKept,
  type MarketingClock,
  type MarketingStore,
} from "../ports";
import {
  marketingStoreOps, type MarketingClientData,
} from "./store-ops";
import { marketingStoreCoord } from "./store-coord";

/** What a test may choose for the Store. */
export type MarketingStoreOptions = {
  /** Longest a transaction step may run, in milliseconds. */
  transactionMs?: number;
  /** The Clock leases and invoice numbers read; the system's if none. */
  clock?: MarketingClock;
  /** True while a journal is played again: those writes were accepted
   * when they were made, so the rules on new talks do not judge them. */
  replaying?: () => boolean;
  /** For an order given as a file: the yes to its brief, or null. */
  orderYes?: () => MarketingOrderYes | null;
};

const systemClock: MarketingClock = {
  now: async () => marketingOk({ instant: new Date().toISOString() }),
  localDate: async () => marketingOk({
    date: new Date(Date.now() + 4 * 3_600_000).toISOString().slice(0, 10) }),
};

const TIMED_OUT = Symbol("timed-out");
const THREW = Symbol("threw");

/** Makes an empty in-memory Store. */
export function marketingMemoryStore(
  options: MarketingStoreOptions = {},
): MarketingStore {
  const limit = options.transactionMs ?? 5000;
  const clients = new Map<string, MarketingClientData>();
  const inside = new AsyncLocalStorage<true>();
  const data = (client: string) => {
    let d = clients.get(client);
    if (!d) clients.set(client, d = new Map());
    return d;
  };
  const tails = new Map<string, Promise<unknown>>();
  const locked = <T>(client: unknown, fn: () => Promise<T>): Promise<T> => {
    if (inside.getStore()) {
      return Promise.resolve(marketingRefuse("reentrant",
        "a step must use its own handle, not the store") as T);
    }
    const key = typeof client === "string" ? client : "";
    const run = (tails.get(key) ?? Promise.resolve()).then(fn, fn);
    tails.set(key, run.catch(() => undefined));
    return run;
  };
  const plain = marketingStoreOps(data, undefined, undefined,
    options.replaying, options.orderYes);
  const wrapped = Object.fromEntries(Object.entries(plain).map(
    ([name, op]) => [name, (client: unknown, ...a: unknown[]) =>
      locked(client, () => (op as (...x: unknown[]) => Promise<unknown>)(
        client, ...a))],
  )) as unknown as typeof plain;
  const store: MarketingStore = marketingGuard({
    ...wrapped,
    ...marketingStoreCoord(options.clock ?? systemClock),
    transaction: (client, step) => {
      if (typeof step !== "function"
        || !MarketingClientId.safeParse(client).success) {
        return Promise.resolve(marketingRefuse("transaction-failed",
          "a client and a step are needed"));
      }
      return marketingRowsKept(() => store, () => locked(client, async () => {
        const work: MarketingClientData = structuredClone(data(client));
        let open = true;
        const tx = marketingStoreOps(() => work, client, () => open,
          options.replaying, options.orderYes);
        const timer = { id: undefined as ReturnType<typeof setTimeout>
          | undefined };
        const clock = new Promise<typeof TIMED_OUT>((res) => {
          timer.id = setTimeout(() => res(TIMED_OUT), limit);
        });
        const run = inside.run(true, () => Promise.resolve()
          .then(() => step(tx)).catch(() => THREW));
        try {
          const r = await Promise.race([run, clock]);
          open = false;
          if (r === TIMED_OUT) {
            return marketingRefuse("transaction-timeout",
              "the step ran too long; nothing was kept");
          }
          if (r === THREW || typeof r !== "object" || r === null
            || typeof (r as { ok?: unknown }).ok !== "boolean") {
            return marketingRefuse("transaction-failed",
              "the step failed; nothing was kept");
          }
          if ((r as { ok: boolean }).ok) clients.set(client, work);
          return r as never;
        } finally {
          open = false;
          clearTimeout(timer.id);
        }
      }));
    },
    operatorViewClientIds: async () => marketingOk({
      clients: [...clients].filter(([, d]) => [...d.values()]
        .some((t) => t.size > 0)).map(([c]) => c).sort(),
    }),
  }, "invalid-record");
  return store;
}
