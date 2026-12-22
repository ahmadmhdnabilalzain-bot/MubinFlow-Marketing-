// The bounded tries of one piece (LEDGER 4zd): when a buyer or a check
// still says no, the best version goes on, marked left with the reasons.
// No order stops here.
import { withoutClaims } from './social-claims.mjs';

/** The most versions of one piece that are read. */
export const VERSIONS = 3;

/** Whether the buyer said no to the piece. */
export const buyerNo = (a) => Boolean(a) && (a.unread !== undefined
  || ['myBusiness', 'clearInThree', 'offerClear', 'wantsMore']
    .some((k) => a[k] === false));

// a fault of our own checks weighs more than a buyer's remark
const score = (t) => t.why.length * 100 + t.cold.length;

/** The best of the versions tried, the later of equals, with its
 * reasons; a claim nothing holds is taken out of its words. */
export function bestLeft(tried, brief, { laid }) {
  const t = tried.reduce((best, x) => (score(x) <= score(best) ? x : best));
  const left = [...t.why, ...t.cold];
  const w = withoutClaims(t.w, brief.positioning, brief);
  // with no designer, a design that breaks a rule is a plain picture
  if (!laid && t.why.length && w.design) {
    return { ...w, design: undefined, designSkipped: t.why, left };
  }
  return { ...w, left };
}
