// The steps between the owner's pick and the build, on an order the
// owner judges alone (LEDGER 4xe, 4xl, 4xm). No model judges them and
// the owner's one verdict is the pick (then the review of the build),
// so a made step must not wait for a judge that never comes: it is
// passed on at once and the pass is recorded on the order. The hard
// checks of the build (site-qa) still stand in front of the owner.
import fs from 'node:fs';
import { ownerJudges } from './judge-by.mjs';
import { keepOrder, readOrderText } from './order-file.mjs';

export const THROUGH = ['website-visuals', 'website-design',
  'website-motion'];

/** Marks `step` signed for an owner-judged order; false (and nothing
 * written) for any other order or step. */
export function passThrough(file, step, at = new Date().toISOString()) {
  const order = readOrderText(file);
  if (!ownerJudges(order) || !THROUGH.includes(step)) return false;
  if ((order.signed ?? []).includes(step)) return false;
  order.signed = [...(order.signed ?? []), step];
  order.ownerThrough = [...(order.ownerThrough ?? []), { step, at,
    note: 'made, no model judge (4xe); the owner reviews the build' }];
  keepOrder(file, order);
  return true;
}
