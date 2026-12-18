// The floor gate in the coded flow (LEDGER 4mg, 4lc): nothing below the
// floor of its sector is shown. After the concept pictures are made and
// before the client or the owner sees one, each picture shown has a floor
// verdict that passed; the page has one before the client's final
// approval (that gate is in the marketing package, on the job). The
// verdicts are kept on the order, as the flow keeps its records. A
// verdict is filed only after the contract's own schema and round rules
// accept it. Nothing here judges: tools/floor-gate.mjs asks the judge.
import { shortlistOf } from './order-wiring.mjs';
import { verdictCounts } from './verdict-void.mjs';
import {
  evidenceNow, pictureVersion, visualShownProblems,
} from './visual-floor.mjs';

const list = (v) => (Array.isArray(v) ? v : []);

/** Why these subjects of a kind may not be shown; [] when each has a
 * floor verdict that passed. Same rule as the contract's
 * `marketingFloorShownProblems` (a test holds the two together). */
export function floorShownProblems(order, kind, subjects, at) {
  return subjects.filter((s) => !list(order?.floor).some((v) =>
    v.kind === kind && v.subject === s && v.outcome === 'pass'
    && verdictCounts(v)))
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

const SHOWN = 'shown to the client or the owner';

/** The verdicts beside the whole reference list (LEDGER 4nt). */
const wholeList = (order, want, at, evidence = evidenceNow()) =>
  visualShownProblems(order?.visualFloor, order?.sector
    ? { ...want, sector: order.sector } : want, evidence, at);

/** Why the concept pictures may not be signed off for showing: each
 * has the sector's floor verdict (4mg) and one beside the whole list
 * (4nt), of some version; the exact picture is checked at the send. */
export function floorSignProblems(order, body) {
  const shown = picturesShown(body);
  const evidence = evidenceNow();
  return [...floorShownProblems(order, 'pictures', shown, SHOWN),
    ...shown.flatMap((c) => wholeList(order, { kind: 'concept',
      subject: c, version: null }, SHOWN, evidence))];
}

/** Whether a send goes where the client or the owner sees it. */
export const seenByPeople = (to, ownSite) => ownSite || to === 'client'
  || to === 'owner';

/** Why a picture may not be sent: no passing verdict for its concept. */
export function floorSendProblems(order, { to, ownSite, concept,
  picture }) {
  if (!seenByPeople(to, ownSite)) return [];
  if (!concept) {
    return ['floor gate: send names the concept of the picture '
      + '(--concept), so its floor verdict can be found'];
  }
  const own = floorShownProblems(order, 'pictures', [concept], SHOWN);
  const version = picture ? pictureVersion(picture) : null;
  if (!picture) return [...own, 'floor gate: send names the picture '
    + 'file, so its version can be found'];
  return [...own, ...wholeList(order, { kind: 'concept',
    subject: concept, version }, SHOWN)];
}
