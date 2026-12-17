// The floor gate in the coded flow (LEDGER 4mg, 4lc): nothing below the
// floor of its sector is shown. After the concept pictures are made and
// before the client or the owner sees one, each picture shown has a floor
// verdict that passed; the page has one before the client's final
// approval (that gate is in the marketing package, on the job). The
// verdicts are kept on the order, as the flow keeps its records. A
// verdict is filed only after the contract's own schema and round rules
// accept it. Nothing here judges: tools/floor-gate.mjs asks the judge.
import { shortlistOf } from './order-wiring.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** Why these subjects of a kind may not be shown; [] when each has a
 * floor verdict that passed. Same rule as the contract's
 * `marketingFloorShownProblems` (a test holds the two together). */
export function floorShownProblems(order, kind, subjects, at) {
  return subjects.filter((s) => !list(order?.floor).some((v) =>
    v.kind === kind && v.subject === s && v.outcome === 'pass'))
    .map((s) => `floor gate: ${s} has no passing floor verdict; `
      + `it is not ${at}`);
}

/** The pictures a set is shown with: the shortlist (else every picture
 * passed as premium), else every picture made. */
export function picturesShown(body) {
  const given = shortlistOf(body);
  return given.length > 0 ? given
    : list(body?.pictures).map((p) => p.concept);
}

/** Why the concept pictures may not be signed off for showing. */
export function floorSignProblems(order, body) {
  return floorShownProblems(order, 'pictures', picturesShown(body),
    'shown to the client or the owner');
}

/** Whether a send goes where the client or the owner sees it. */
export const seenByPeople = (to, ownSite) => ownSite || to === 'client'
  || to === 'owner';

/** Why a picture may not be sent: no passing verdict for its concept. */
export function floorSendProblems(order, { to, ownSite, concept }) {
  if (!seenByPeople(to, ownSite)) return [];
  if (!concept) {
    return ['floor gate: send names the concept of the picture '
      + '(--concept), so its floor verdict can be found'];
  }
  return floorShownProblems(order, 'pictures', [concept],
    'shown to the client or the owner');
}
