// Whether two worked-out values say the same, whatever the order: a
// store writes object keys sorted, so what is worked out again from a
// stored record may list its falls in another order.
import { marketingCanonicalJson } from "./marketing-product-hash";

const ordered = (v: unknown): unknown =>
  Array.isArray(v) ? v.map(ordered).map((x) => [
    marketingCanonicalJson(x ?? null), x] as const)
    .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)).map(([, x]) => x)
    : v && typeof v === "object"
      ? Object.fromEntries(Object.entries(v).map(
        ([k, x]) => [k, ordered(x)]))
      : v;

/** Key order and list order aside. */
export const marketingSameValues = (a: unknown, b: unknown): boolean =>
  marketingCanonicalJson(ordered(a) ?? null)
    === marketingCanonicalJson(ordered(b) ?? null);
