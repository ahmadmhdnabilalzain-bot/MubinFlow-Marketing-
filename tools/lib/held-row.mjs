// The one record of a held run, on the approval road (order.approvals) and
// the people road (people/held.json). The host reads it and tells the
// Account Manager; the run itself ends with the record's sentence.

const sentence = (why) => {
  const s = String(why).replace(/\s+/g, ' ').trim().replace(/\.+$/, '');
  return `${s[0].toUpperCase()}${s.slice(1)}.`;
};

import { usageContext } from './usage.mjs';

/** `order` is the job number (else the one the run is metered under),
 * `matter` what is held, `seat` who was asked.
 * The row holds the order it names (held-rows.mjs), so it must name one. */
export const heldRow = ({ order, matter, seat, why, at }) => {
  const named = order ?? usageContext().job;
  if (!named) {
    throw new Error(`the held row for ${matter} names no order, so it `
      + `would hold nothing: ${why}`);
  }
  return { kind: 'held', order: named, matter, seat, to: 'account-manager',
    why: sentence(why), at };
};

/** The error that ends a held run: no caller may take it for a result. */
export const heldError = (row, how) => Object.assign(
  new Error(how ? `${row.why} ${sentence(how)}` : row.why),
  { held: row, unprepared: true });
