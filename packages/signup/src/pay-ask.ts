// What payment asks for (LEDGER 4re): the job's full price. The order
// waits at "payment" while payments are off or no price is set (4qq);
// nothing beyond it runs. Pure: the facts come in, a verdict goes out.
// Whether the client owes anything first is the door's (settle-free).
import type { Order } from "./book";
import { marketingPriceOf, priceKeyOf, type PriceTable } from "./prices";
import { refuse, type R } from "./result";

export type PayAskCode = "payments-off" | "no-price";

/** What the host knows when payment is asked. */
export type PayAskFacts = {
  /** MARKETING_PAYMENTS is on. */
  paymentsOn: boolean;
  prices: PriceTable;
  /** A practice or rehearsal order: with no price set it runs through
   * at 0 and no provider is called (5ca). */
  practice?: boolean;
};

/** The full price to ask for a service order, in net fils, or why
 * payment is not asked yet. */
export function marketingPayAsk(o: Pick<Order, "service" | "package">,
  f: PayAskFacts): R<{ netFils: number }, PayAskCode> {
  if (!f.paymentsOn) return refuse("payments-off",
    "Payment is not open yet. Your order waits at payment.");
  const key = priceKeyOf(o);
  const net = key ? marketingPriceOf(f.prices, key)
    ?? (f.practice ? 0 : null) : null;
  if (net === null) return refuse("no-price",
    "The price is not set yet. Your order waits at payment.");
  return { ok: true, netFils: net };
}
