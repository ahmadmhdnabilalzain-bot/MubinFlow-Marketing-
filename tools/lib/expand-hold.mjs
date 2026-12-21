// The owner's review hold (LEDGER 4ua) as it applies to the expansion:
// the creative director's review and sign-off run only under an owner
// lift for that one step (4ym). Never opens the hold.
import { loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { liftFor } from './review-lift.mjs';

/** The sign-off step a lift must name, at its version. */
export const signStep = (order, runsDir, version) => ({ kind: 'sign-off',
  jobNumber: `INT-${order.orderId}`, artifact: 'website-concept',
  version, agent: 'creative-director', runsDir });

const lifted = (cfg, order, runsDir) => (cfg.reviewHold?.lifts ?? [])
  .some((e) => e.artifact === 'website-concept'
    && liftFor(cfg, signStep(order, runsDir, e.version)));

/** Why a paid expansion may not run, or null. */
export function reviewBlock(order, runsDir, cfg = loopConfig()) {
  if (!reviewHeld(cfg) || lifted(cfg, order, runsDir)) return null;
  return 'held (4ua): the creative director\'s review of the expanded '
    + 'concept needs the owner\'s one-step lift (as 4ym): an entry in '
    + `org/gen-loop.json reviewHold.lifts for order ${order.orderId}, `
    + 'website-concept (its filed version), creative-director';
}
