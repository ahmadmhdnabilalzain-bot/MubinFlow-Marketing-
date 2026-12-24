// The outsider kind of call: the practice clients and their judges, who
// must not hold the agency's knowledge or the test would be unfair. The
// gateway meters them like any call and hands them nothing. Allowed by
// what is sent, and only in a practice job that belongs to no order.
import { sha16 } from './knowledge-pool.mjs';

export const OUTSIDER = 'You are not part of the agency and hold none of '
  + 'its knowledge, packs or rules.';
const JOB = /^INT-practice(-|$)/;

/** For the gateway: what an outsider call carries and what its line
 * records. Null when the call may not use this kind. */
export function outsiderCall(spec, c) {
  const o = spec.outsider;
  if (spec.provider !== 'anthropic' || !o || c.order
    || !JOB.test(String(c.job)) || !String(o.system).startsWith(OUTSIDER)) {
    return null;
  }
  return { k: { prefix: '' }, door: { delivered: true, kind: 'outsider',
    sectionsSha: sha16(o.system) } };
}
