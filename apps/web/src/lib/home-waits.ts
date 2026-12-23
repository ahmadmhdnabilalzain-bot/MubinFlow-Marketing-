// What waits for the client on the home and on "What waits for me",
// named one by one. Pure: it takes the facts and writes no words.
import { orderNow } from "@payroll/marketing-client-api";

export type OwedOrder = { id: string; failed: boolean };
type Row = { id: string; state: string; stage: string;
  job: string | null };

/** Whether the checkout would take each unpaid order now. */
export type Payable = (order: string) => boolean;

/** The orders whose payment is the client's next step. */
export function owedOrders(rows: readonly Row[], paymentsOn: boolean,
  payable: Payable = () => true): OwedOrder[] {
  return rows.flatMap((o) => orderNow({ payment: o.state, job: o.job,
    kinds: [o.stage], paymentsOn, payable: payable(o.id) }).next === "pay"
    ? [{ id: o.id, failed: o.state === "payment-failed" }] : []);
}

export type BannerKind = "several" | "pay" | "docs" | "one" | "step"
  | "ask" | "waiting-us" | "clear";

/** Which banner the home shows. Questions have their own tile: they
 * take the banner only when nothing else waits. */
export function bannerOf(f: { pay: number; asks: number;
  docs: boolean; questions: number; step?: boolean;
  waitingUs?: boolean }):
  { kind: BannerKind; things: number } {
  const things = f.pay + f.asks + (f.docs ? 1 : 0);
  if (things > 1) return { kind: "several", things };
  const kind: BannerKind = f.pay ? "pay" : f.docs ? "docs"
    : f.asks ? "one" : f.step ? "step" : f.questions > 0 ? "ask"
      : f.waitingUs ? "waiting-us" : "clear";
  return { kind, things };
}
