// What the road does for a part that does not do it: the operator's
// own entries (the limit of a platform whose pages state none).
import type { World } from "./world";

/** The operator's limit for a platform whose pages state no account
 * quota (the host writes it as a row that says it is the operator's),
 * for each platform the client has linked that needs one. */
export async function operatorLimits(w: World, client: string) {
  const OP = { userId: "u-road-operator", name: "Road operator",
    role: "operator" };
  const l = await w.ports.store.list(client, "capability",
    (c) => c.operation === "publish" && c.offered);
  if (!l.ok) throw new Error(l.message);
  const stated = new Set(l.records.filter((x) =>
    x.record.quota?.heldBy === "account").map((x) => x.record.platform));
  let n = 0;
  for (const p of new Set(l.records.map((x) => x.record.platform))) {
    if (stated.has(p)) continue;
    const r = await w.h.operator.platformLimit(OP, p, { amount: 100,
      per: "day" });
    if (!r.ok) throw new Error(r.message);
    n += 1;
  }
  return n;
}
