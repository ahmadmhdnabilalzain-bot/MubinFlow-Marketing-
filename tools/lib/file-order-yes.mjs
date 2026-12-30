// A make for a client is refused without that client's own yes to the
// brief. For an order given as a file the yes is its `briefYes`: who,
// when and which brief version. The host hands it to the store, whose
// own rule refuses (ports/built-from-rule.ts).

/** The order's yes, or undefined. A part of one is refused in words. */
export function briefYesOf(order) {
  const y = order.briefYes;
  if (y === undefined) return undefined;
  if (typeof y?.by !== 'string' || y.by.trim() === ''
    || Number.isNaN(Date.parse(y?.at))
    || !Number.isInteger(y?.version) || y.version < 1) {
    throw new Error('the order\'s briefYes needs who (by), when (at) and '
      + 'the brief version (version) the client said yes to');
  }
  return y;
}
