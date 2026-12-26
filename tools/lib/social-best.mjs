// The bounded tries of one piece (LEDGER 4zd): when a buyer or a check
// still says no, the best version goes on, marked left with the reasons.
// That is for matters of taste: what nothing proves or the client refused
// goes back to the writer before it is kept (social-order-keep.mjs).
import { hardFaults } from './social-safe.mjs';

/** The most versions of one piece that are read. */
export const VERSIONS = 3;

/** Whether the buyer said no to the piece. */
export const buyerNo = (a) => Boolean(a) && (a.unread !== undefined
  || ['myBusiness', 'clearInThree', 'offerClear', 'wantsMore']
    .some((k) => a[k] === false));

// a fault of our own checks weighs more than a buyer's remark
const score = (t) => t.why.length * 100 + t.cold.length;

/** The best of the versions tried, the later of equals, with its
 * reasons. */
export function bestLeft(tried, brief, { laid, locked, ...rules }) {
  const t = tried.reduce((best, x) => (score(x) <= score(best) ? x : best));
  const left = [...t.why, ...t.cold, 'gone on: the best version'];
  // with no designer, a design that breaks a rule is a plain picture,
  // unless its words were accepted
  if (!laid && !locked && t.why.length && t.w.design
    && !hardFaults(t.w, brief, rules).length) {
    return { ...t.w, design: undefined, designSkipped: t.why, left };
  }
  return { ...t.w, left };
}
