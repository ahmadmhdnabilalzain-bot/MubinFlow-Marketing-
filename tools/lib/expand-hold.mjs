// The owner's review hold (LEDGER 4ua) as it applies to the expansion:
// the creative director's review and sign-off run only under an owner
// lift for that one step (4ym). Never opens the hold.
import fs from 'node:fs';
import path from 'node:path';
import { loopConfig, reviewHeld } from './gen-loop-config.mjs';
import { liftFor } from './review-lift.mjs';

/** The sign-off step a lift must name, at its version. */
export const signStep = (order, runsDir, version) => ({ kind: 'sign-off',
  jobNumber: `INT-${order.orderId}`, artifact: 'website-concept',
  version, agent: 'creative-director', runsDir });

/** The unspent lift for this order, or null; `version`: only one that
 * names that version. */
const lifted = (cfg, order, runsDir, version) => (cfg.reviewHold?.lifts
  ?? []).filter((e) => e.artifact === 'website-concept'
  && (version === undefined || e.version === version))
  .map((e) => liftFor(cfg, signStep(order, runsDir, e.version)))
  .find(Boolean) ?? null;

/** Marks the lift for `version` spent: one lift, one review. */
export function spendLift(order, runsDir, version, cfg = loopConfig()) {
  const lift = lifted(cfg, order, runsDir, version);
  if (!lift) return;
  fs.mkdirSync(runsDir, { recursive: true });
  fs.writeFileSync(path.join(runsDir,
    'website-concept-creative-director-sign-off.loop.json'),
  JSON.stringify({ ownerLift: lift, docVersion: version }, null, 1));
}

/** Why a paid expansion may not run, or null. */
export function reviewBlock(order, runsDir, cfg = loopConfig(), version) {
  if (!reviewHeld(cfg) || lifted(cfg, order, runsDir, version)) return null;
  return 'held (4ua): the creative director\'s review of the expanded '
    + 'concept needs the owner\'s one-step lift (as 4ym): an entry in '
    + `org/gen-loop.json reviewHold.lifts for order ${order.orderId}, `
    + 'website-concept (its filed version), creative-director';
}
