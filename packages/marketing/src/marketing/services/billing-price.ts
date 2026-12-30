// Prices a new top-up and stores it unpaid.
import {
  MarketingTopUp, type MarketingSigner,
} from "@payroll/contract";
import {
  marketingFilsToMoney, marketingFixedPriceFils, marketingPriceHeld,
} from "@payroll/engine/marketing";
import { marketingOk } from "../ports";
import {
  marketingBillingRefuse, type MarketingBillingEnv,
} from "./billing-types";
import { MarketingTopUpIn } from "./input";

type TopIn = ReturnType<typeof MarketingTopUpIn.parse>;
type Who = { signer: MarketingSigner; now: string };

/** Prices a new top-up from the owner's fixed table and stores it
 * unpaid, so the price stays what it was when first asked. An item not
 * in the table is no service and is refused. */
export async function marketingPriceTopUp(
  e: MarketingBillingEnv, i: TopIn, w: Who) {
  let fils = 0;
  for (const p of i.pieces) {
    if (!e.dryOrders && marketingPriceHeld(p.item)) {
      return marketingBillingRefuse("no-price", "price not set yet");
    }
    const one = marketingFixedPriceFils(p.item);
    if (!one.ok) return marketingBillingRefuse(one.code === "no-price"
      ? "no-price" : "bad-input", one.message);
    fils += one.fils;
  }
  const price = marketingFilsToMoney(fils);
  if (price === null || fils === 0) {
    return marketingBillingRefuse("bad-amount", "nothing to charge");
  }
  const rec = MarketingTopUp.safeParse({ id: i.id, client: i.client,
    period: i.period, amount: price, requestedBy: w.signer,
    reason: i.reason, requestedAt: w.now });
  if (!rec.success) {
    return marketingBillingRefuse("bad-input", "the top-up is not whole");
  }
  const made = await e.ports.store.create(i.client, "top-up", rec.data);
  if (!made.ok) {
    // the same top-up asked at the same instant: the first one stands
    const first = await e.ports.store.get(i.client, "top-up", i.id);
    if (first.ok) return first;
    return marketingBillingRefuse("store-failed", made.message);
  }
  return marketingOk({ record: rec.data, version: made.version });
}
