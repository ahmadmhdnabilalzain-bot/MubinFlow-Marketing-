// A store that dies at its Nth write and takes no more until restored.
import type { MarketingStore } from "../../src/marketing/ports/store";

export function killable(store: MarketingStore) {
  let left = Infinity;
  const gate = () => {
    if ((left -= 1) < 0) throw new Error("the store died");
  };
  const ops = <T extends object>(t: T): T => new Proxy(t, {
    get(o, k) {
      const v = Reflect.get(o, k) as unknown;
      if (typeof v !== "function") return v;
      if (k === "create" || k === "replace") {
        return (...a: unknown[]) => (gate(), v.apply(o, a));
      }
      if (k === "transaction") {
        return (c: string, run: (tx: object) => unknown) => v.call(o, c,
          (tx: object) => run(ops(tx)));
      }
      return v.bind(o);
    },
  });
  return { store: ops(store), at: (n: number) => { left = n; },
    restore: () => { left = Infinity; } };
}
