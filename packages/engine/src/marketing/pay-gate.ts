// The payment gate (LEDGER 4ez, step 11): nothing that spends runs, and
// no preview shows, until the client's month is paid. Payment is by
// order (LEDGER 4lt): a unit asks whether its own order is paid, and
// another order's payment never counts. A monthly plan is one order
// per month, so a month maps to its order.
import { marketingMonthOrderId } from "@payroll/contract";

/** What the gate knows of one client's month. */
export type MonthPayment = {
  /** The month asked about, "2026-12". */
  month: string;
  /** The plan is approved and its charge is paid. */
  paid: boolean;
  /** Why not, when it is not: shown to the operator, never guessed. */
  note?: string | undefined;
};

export type SpendVerdict = { ok: true }
  | { ok: false; reason: string };

/** May a unit that spends money run? Unpaid or unknown: held. */
export function maySpend(m: MonthPayment | null | undefined,
  spends: boolean): SpendVerdict {
  if (!spends) return { ok: true };
  if (!m) return { ok: false, reason: "payment: no paid month is "
    + "known for this client; the unit waits for payment" };
  if (!m.paid) return { ok: false, reason: `payment: ${m.month} is not `
    + `paid${m.note ? ` (${m.note})` : ""}; the unit waits for payment` };
  return { ok: true };
}

/** Previews show only when the month is paid. */
export function previewsShown(m: MonthPayment | null | undefined):
  boolean {
  return m?.paid === true;
}

/** What the gate knows of one order. */
export type OrderPayment = { id: string; paid: boolean;
  note?: string | undefined };

/** The order of a client's month: the monthly plan is one order a
 * month, so the month maps to this id. */
export const marketingMonthOrder = marketingMonthOrderId;

/** Is this order paid? Only its own payment counts: no order named, an
 * order nobody knows, or one unpaid is held, and says why. */
export function orderPaid(order: string | undefined,
  orders: readonly OrderPayment[] | undefined): SpendVerdict {
  if (!order) return { ok: false, reason: "payment: the job has no "
    + "order; the unit waits for an order and its payment" };
  const o = (orders ?? []).find((x) => x.id === order);
  if (!o) return { ok: false, reason: `payment: order ${order} is not `
    + "known; the unit waits for payment" };
  if (!o.paid) return { ok: false, reason: `payment: order ${order} is `
    + `not paid${o.note ? ` (${o.note})` : ""}; the unit waits for `
    + "payment" };
  return { ok: true };
}
