// The gates a made website-concept document meets before the creative
// director's review (LEDGER 4lc, 4pt): the one list `make` runs after
// each submission (make-concept-run.mjs) and `tools/concept-gates.mjs`
// runs on a stored submission, with no model call. One list, so the two
// can never differ. Pure: nothing here runs a model or writes a file.
import fs from 'node:fs';
import { briefItemsOf, coverageFaults } from './brief-coverage.mjs';
import { patternFaults } from './fresh-eyes.mjs';
import { liveOnly, liveOnlyFaults } from './live-only.mjs';
import { wholeOfferFaults } from './concept-whole-offer.mjs';
import { keptProblems, docProblems } from './make-concept.mjs';
import { producedFaults } from './make-facts.mjs';
import { suiteRecordOf } from './visual-flow-council.mjs';
import { changeListFaults, changeListProblems } from './change-list.mjs';
import { intakeOf } from './order-context.mjs';
import { conceptAmbitionFaults } from './ambition-gate.mjs';
import { ownerJudges } from './judge-by.mjs';
import { distinctProblems } from './concept-distinct.mjs';
import { clientNoveltyFaults } from './client-novelty-gate.mjs';
import { judgeProblems } from './concept-distinct-judge.mjs';
import {
  adjustDocProblems, adjustedIds, earlierOf, moreSetDocProblems,
} from './concept-more.mjs';
import { readText } from './read-text.mjs';
import { conceptFingerprint } from './step-loop.mjs';
import { elementAskFaults } from './concept-elements.mjs';

const approvedOf = (body) => (Array.isArray(body?.landingConcepts)
  ? body.landingConcepts : []).filter((c) => c.status === 'approved');

/** The distinctness gates of the five (LEDGER 4rf): each concept's
 * fields differ from every other's, from the first set's when the
 * client asked for another, and a blind judge rates each pair at the
 * bar. `read`: the reader of the judge's file. */
export function conceptDistinctFaults(order, body, read = readText) {
  const approved = approvedOf(body);
  const adj = adjustedIds(order);
  const fields = [...distinctProblems(approved, earlierOf(body), adj),
    ...clientNoveltyFaults(order, approved),
    ...moreSetDocProblems(order, body), ...adjustDocProblems(order, body)];
  // the judge rates the five only once their fields say they differ
  if (ownerJudges(order)) return fields;
  return fields.length > 0 ? fields : judgeProblems(
    body?.conceptReview?.distinct, read, approved,
    adj.length > 0 ? undefined : conceptFingerprint(approved), adj);
}

/** The whole-offer rule (4xr) on the order's approved concepts: all of
 * them, or only the ids `order.wholeOffer.ids` names (concepts the owner
 * kept stay as they are). The product features are the order's data. */
export function wholeOfferGate(order, body) {
  const suite = suiteRecordOf(order);
  if (!suite) return [];
  let features = {};
  try {
    features = JSON.parse(fs.readFileSync(order.productFeatures?.file,
      'utf8')).features ?? {};
  } catch { /* none recorded: the other checks still run */ }
  const ids = order.wholeOffer?.ids;
  return approvedOf(body).filter((c) => !ids || ids.includes(c.id))
    .flatMap((c) => wholeOfferFaults(c, suite, features));
}

/** Brief coverage (4xs) on every approved concept: the items the signed
 * brief lists, from the order or the suite record. */
export function coverageGate(order, body) {
  const items = briefItemsOf(order, suiteRecordOf(order));
  const only = liveOnly(suiteRecordOf(order));
  return approvedOf(body).flatMap((c) => coverageFaults(c, items,
    { liveOnly: only }));
}

/** Live products only (4ya): no roadmap or coming-soon line when the
 * order's suite record holds nothing but live products. */
export const liveOnlyGate = (order, body) => approvedOf(body).flatMap(
  (c) => liveOnlyFaults(c, suiteRecordOf(order)));

/** The sector patterns (4xt): each concept names one the CD's study of
 * the client's sector leaders recorded on the order. */
export const patternGate = (order, body) => approvedOf(body).flatMap(
  (c) => patternFaults(c, order.sectorPatterns?.names ?? []));

/** Every fault of the document `body` against the order: the kept five
 * (`kept`), the flow's design, signed-fact and review rules, then the
 * record of the uploads and the talk of the agent's own tools. `m`: the
 * marketing package. [] when the document stands. */
export function conceptGateFaults(m, order, body, kept) {
  return [...keptProblems(body, kept),
    ...changeListProblems(order, intakeOf(order)),
    ...changeListFaults(order, JSON.stringify(body ?? {}), {},
      intakeOf(order)),
    ...docProblems(body, order, suiteRecordOf(order)),
    ...producedFaults(m, order, body), ...conceptAmbitionFaults(body),
    ...elementAskFaults(approvedOf(body), order),
    ...conceptDistinctFaults(order, body),
    ...wholeOfferGate(order, body), ...coverageGate(order, body),
    ...patternGate(order, body), ...liveOnlyGate(order, body)];
}
