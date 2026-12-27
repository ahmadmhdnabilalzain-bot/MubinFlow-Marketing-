// A held row for a seat that gave no answer carries the order's clock, so
// the step is run again by itself (order-held.ts) and the row stays until
// an answer closes it. Every raiser of such a row passes it through here.
// An answer that cannot be used is another thing: held for a person.

/** `row` as the row of a silent seat. */
export const silentRow = (row) => ({ ...row, clock: true, open: true });
