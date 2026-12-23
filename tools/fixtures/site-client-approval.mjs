// The stand-in client's approval of the three website documents, so a
// build of a stand-in order may run. Test data: never a real order.
import { SITE_APPROVED } from '../lib/site-approval.mjs';

export function approveAsStandIn(order) {
  order.awaiting = (order.awaiting ?? [])
    .filter((a) => !SITE_APPROVED.includes(a.artifact));
  order.signed = [...new Set([...order.signed ?? [], ...SITE_APPROVED])];
  order.records.push(...SITE_APPROVED.map((artifact) => ({ artifact,
    kind: 'sign-off', role: 'client', typed: 'stand-in', done: true })));
}
