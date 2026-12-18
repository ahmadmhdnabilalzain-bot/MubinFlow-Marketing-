// The price of a service for a client and period, written by the tier
// choice beside the two budgets. It takes a Store or a transaction
// handle, so the choice can write both in one step.
import { MarketingServicePrice } from "@payroll/contract";
import {
  marketingOk, marketingRefuse, type MarketingStoreOps,
} from "../ports";

/** Writes a price: the same price again changes nothing; a new one
 * replaces the old. Answers `changed`. */
export async function marketingWriteServicePrice(ops: MarketingStoreOps,
  input: unknown) {
  const p = MarketingServicePrice.safeParse(input);
  if (!p.success) return marketingRefuse("invalid-record",
    `fails its schema at ${p.error.issues.map((i) => i.path.join("."))}`);
  const r = p.data;
  const key = `${r.period}/${r.service}`;
  const old = await ops.get(r.client, "service-price", key);
  if (!old.ok) {
    const made = await ops.create(r.client, "service-price", r);
    return made.ok ? marketingOk({ price: r, changed: true }) : made;
  }
  const o = old.record;
  if (o.priceForPeriod === r.priceForPeriod && o.tier === r.tier) {
    return marketingOk({ price: o, changed: false });
  }
  const done = await ops.replace(r.client, "service-price", r, old.version);
  return done.ok ? marketingOk({ price: r, changed: true }) : done;
}

/** A client's prices for a period, in key order. */
export async function marketingServicePrices(ops: MarketingStoreOps,
  client: string, period: string) {
  const l = await ops.list(client, "service-price",
    (r) => r.period === period);
  return l.ok ? l.records.map((x) => x.record) : [];
}
