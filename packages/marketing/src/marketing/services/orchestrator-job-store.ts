// The store as a brief task sees it: the client-brief of its own job
// only, so no other order's brief is read, revised or signed by it.
import type { MarketingStoreOps } from "../ports";

type Doc = { jobNumber?: string; envelope: { artifact: string } };

export function marketingOfJob<T extends MarketingStoreOps>(store: T,
  job: string): T {
  const mine = (d: unknown) => {
    const x = d as Doc;
    return x.envelope.artifact !== "client-brief" || x.jobNumber === job;
  };
  return new Proxy(store, { get(t, key) {
    if (key === "list") {
      return (c: string, n: string, f?: (r: never) => boolean) =>
        (t.list as any)(c, n, n !== "document" ? f
          : (r: never) => mine(r) && (f?.(r) ?? true));
    }
    if (key === "get") {
      return async (c: string, n: string, id: string) => {
        const got = await (t.get as any)(c, n, id);
        return n !== "document" || !got.ok || mine(got.record) ? got
          : { ok: false, code: "not-found", message: "not found" };
      };
    }
    if (key === "transaction") {
      return (c: string, fn: (tx: MarketingStoreOps) => unknown) =>
        (t as any).transaction(c, (tx: MarketingStoreOps) =>
          fn(marketingOfJob(tx, job)));
    }
    const v = Reflect.get(t, key);
    return typeof v === "function" ? v.bind(t) : v;
  } });
}
