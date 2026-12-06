// The in-memory Store: records by client, version checks, unique
// keys, a lease on due actions, and all-or-nothing transactions.
import {
  marketingOk, marketingRefuse, type MarketingStore,
} from "../ports";
import {
  marketingStoreOps, type MarketingClientData,
} from "./store-ops";

/** Makes an empty in-memory Store. */
export function marketingMemoryStore(): MarketingStore {
  const clients = new Map<string, MarketingClientData>();
  const data = (client: string) => {
    let d = clients.get(client);
    if (!d) clients.set(client, d = new Map());
    return d;
  };
  let tail: Promise<unknown> = Promise.resolve();
  const locked = <T>(fn: () => Promise<T>): Promise<T> => {
    const run = tail.then(fn, fn);
    tail = run.catch(() => undefined);
    return run;
  };
  const plain = marketingStoreOps(data);
  const wrapped = Object.fromEntries(Object.entries(plain).map(
    ([name, op]) => [name, (...a: unknown[]) =>
      locked(() => (op as (...x: unknown[]) => Promise<unknown>)(...a))],
  )) as unknown as typeof plain;
  return {
    ...wrapped,
    transaction: (client, step) => locked(async () => {
      const work: MarketingClientData = structuredClone(data(client));
      const tx = marketingStoreOps(() => work, client);
      try {
        const r = await step(tx);
        if (r.ok) clients.set(client, work);
        return r;
      } catch {
        return marketingRefuse("transaction-failed",
          "the step failed; nothing was kept");
      }
    }),
    operatorViewClientIds: () => locked(async () => marketingOk({
      clients: [...clients].filter(([, d]) => [...d.values()]
        .some((t) => t.size > 0)).map(([c]) => c).sort(),
    })),
  };
}
