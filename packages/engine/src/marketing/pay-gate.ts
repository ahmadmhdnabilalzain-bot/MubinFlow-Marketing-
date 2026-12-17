// The payment gate (LEDGER 4ez, step 11): nothing that spends runs, and
// no preview shows, until the client's order is paid. Payment is by
// order (LEDGER 4lt): a unit asks whether its own order is paid, and
// another order's payment never counts. There is no monthly plan
// (LEDGER 4nr): a job or a package names its own order, and a unit
// with no order waits. `PeriodPayment` below is the reading by the
// period a plan covers (its key, "2026-12-20-45d"), as 4nr says.

/** What the gate knows of one client's period. */
export type PeriodPayment = {
  /** The period asked about: its key, "2026-12-20-45d". */
  period: string;
  /** The plan is approved and its charge is paid. */
  paid: boolean;
  /** Why not, when it is not: shown to the operator, never guessed. */
  note?: string | undefined;
};

export type SpendVerdict = { ok: true }
  | { ok: false; reason: string };

/** May a unit that spends money run? Unpaid or unknown: held. */
export function maySpend(m: PeriodPayment | null | undefined,
  spends: boolean): SpendVerdict {
  if (!spends) return { ok: true };
  if (!m) return { ok: false, reason: "payment: no paid period is "
    + "known for this client; the unit waits for payment" };
  if (!m.paid) return { ok: false, reason: `payment: ${m.period} is not `
    + `paid${m.note ? ` (${m.note})` : ""}; the unit waits for payment` };
  return { ok: true };
}

/** Previews show only when the period is paid. */
export function previewsShown(m: PeriodPayment | null | undefined):
  boolean {
  return m?.paid === true;
}

/** What the gate knows of one order. */
export type OrderPayment = { id: string; paid: boolean;
  note?: string | undefined };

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
