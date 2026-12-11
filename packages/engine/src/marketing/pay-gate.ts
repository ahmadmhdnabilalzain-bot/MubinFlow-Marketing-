// The payment gate (LEDGER 4ez, step 11): nothing that spends runs, and
// no preview shows, until the client's month is paid.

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
