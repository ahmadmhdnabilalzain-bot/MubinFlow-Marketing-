// When payment may be asked (LEDGER 4re): after the intake is
// complete and the brief confirmed, and before any concept. The order
// waits at "payment" while payments are off or no price is set (4qq);
// nothing beyond it runs. Pure: the facts come in, a verdict goes out.
import type { Order } from "./book";
import { marketingDaysOf, type DaysTable } from "./days";
import { marketingPriceOf, priceKeyOf, type PriceTable } from "./prices";
import { refuse, type R } from "./result";

export type PayAskCode = "brief-not-confirmed" | "payments-off"
  | "no-price" | "no-days";

/** What the host knows when payment is asked. */
export type PayAskFacts = {
  /** The intake is complete and the client confirmed the brief. */
  briefConfirmed: boolean;
  /** MARKETING_PAYMENTS is on. */
  paymentsOn: boolean;
  prices: PriceTable;
  /** The working days the client is shown before paying. */
  days: DaysTable;
  /** A practice or rehearsal order: with no price set it runs through
   * at 0 and no provider is called (5ca). */
  practice?: boolean;
};

/** The full price to ask for a service order, in net fils, or why
 * payment is not asked yet. The brief comes first: the client is never
 * asked to pay for a brief they have not confirmed. */
export function marketingPayAsk(o: Pick<Order, "service" | "package">,
  f: PayAskFacts): R<{ netFils: number }, PayAskCode> {
  if (!f.briefConfirmed) return refuse("brief-not-confirmed",
    "Payment is asked after you confirm your brief.");
  if (!f.paymentsOn) return refuse("payments-off",
    "Payment is not open yet. Your order waits at payment.");
  const key = priceKeyOf(o);
  const net = key ? marketingPriceOf(f.prices, key)
    ?? (f.practice ? 0 : null) : null;
  if (net === null) return refuse("no-price",
    "The price is not set yet. Your order waits at payment.");
  if (!f.practice && !marketingDaysOf(f.days, o.service ?? "")) {
    return refuse("no-days", "We cannot take this order yet: its delivery "
      + "date is not set. Nothing is charged.");
  }
  return { ok: true, netFils: net };
}
