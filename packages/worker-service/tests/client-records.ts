// The records of an opened client, which the post step judges against: an
// in-memory host of the product, seeded before the first read.
import {
  marketingMemoryHost, marketingSeedClient, type MarketingPorts,
} from "@payroll/marketing/marketing";

export function clientRecords(notify: (n: unknown) => void = () => {},
  client?: string) {
  const market = marketingMemoryHost({ start: "2026-12-21T06:00:00.000Z" });
  const seeded = marketingSeedClient(market,
    client ? { client } : {});
  // every read waits for the seed, so a rig can be made without awaiting
  const store = new Proxy(market.ports.store, { get: (t, k) => {
    const v = (t as never as Record<string | symbol, unknown>)[k];
    return typeof v === "function" ? async (...a: unknown[]) => {
      await seeded;
      return (v as (...x: unknown[]) => unknown).apply(t, a);
    } : v;
  } });
  const ports: MarketingPorts = { ...market.ports, store,
    notify: { ...market.ports.notify, put: (async (_c: string,
      n: unknown) => { notify(n); return { ok: true }; }) as never } };
  return { market, seeded, ports };
}
