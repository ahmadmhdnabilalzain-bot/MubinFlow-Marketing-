// LEDGER 4nz: no option shown to a client or the owner is deleted. The
// order file keeps each showing, added to and never changed: the order,
// the step, every option shown, the pick and the time. The same shape as
// MarketingShownOptions (packages/marketing/.../shown-options.ts); the
// test parses each one with that schema.

/** The order with one more showing kept; the earlier ones stay as they
 * were. Throws, saying why, when the showing is not valid. */
export function keepShown(order, step, shown, picked, at) {
  const ids = [...shown];
  if (ids.length === 0 || new Set(ids).size !== ids.length) {
    throw new Error(`${step}: the options shown are one or more, once each`);
  }
  if (picked !== null && !ids.includes(picked)) {
    throw new Error(`${step}: the pick ${picked} is not among the options`
      + ' shown');
  }
  const entry = { client: order.client, order: order.orderId, step,
    shown: ids, picked, at };
  return { ...order, shown: [...(order.shown ?? []), entry] };
}

/** Showings of an order that a later file lost: each earlier entry must
 * still be there, unchanged, in the same place. */
export function lostShowings(before, after) {
  const was = before?.shown ?? [];
  const now = after?.shown ?? [];
  return was.filter((e, i) => JSON.stringify(now[i]) !== JSON.stringify(e));
}
