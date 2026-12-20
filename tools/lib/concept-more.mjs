// "None of these" (LEDGER 4rf): if the client likes none of the five,
// one more set of five is made. It is a client request filed through
// the amendment (kind `concept-set`), not a revision round; the order
// allows one such request, and a second is refused plainly. The extra
// set must also differ from the first five (distinctProblems with the
// first set as `earlier`). Pure: nothing here writes a file.
const amendmentsOf = (order) => (Array.isArray(order?.amendments)
  ? order.amendments : []);

export const SET_KIND = 'concept-set';
export const SET_NAME = 'another set of five';
export const MORE_LIMIT = 1;
export const SECOND_REFUSED = 'One more set of five concepts is made per '
  + 'order, and this order has had it. A second more set is not '
  + 'available; choose from the sets you have, or start a new order.';

const changes = (order) => amendmentsOf(order).flatMap((a) => a.changes);

/** The "none of these" requests the order already holds. */
export const moreSetsOf = (order) => changes(order).filter((c) =>
  c.kind === SET_KIND);

/** Revision rounds the amendments used: a request for another set of
 * five is never one (the owner's rule), so it is left out. */
export const roundsUsed = (order) => amendmentsOf(order).filter((a) =>
  a.changes.some((c) => c.kind !== SET_KIND)).length;

/** Why a request for one more set is refused; [] when it stands.
 * `list`: the changes of the amendment being filed. */
export function moreSetProblems(order, list) {
  const mine = list.filter((c) => c?.kind === SET_KIND);
  if (mine.length === 0) return [];
  const out = [];
  if (mine.length > MORE_LIMIT) out.push(SECOND_REFUSED);
  else if (moreSetsOf(order).length >= MORE_LIMIT) {
    out.push(SECOND_REFUSED);
  }
  if (mine.some((c) => c.action !== 'add')) {
    out.push('a request for another set of five is an "add"');
  }
  if (list.length !== mine.length) {
    out.push('a request for another set of five is filed alone; it is '
      + 'not a revision round');
  }
  return out;
}

/** Why the document does not carry an extra set the order is owed:
 * once the client has asked, the document holds the first set it
 * turned down (`earlierSets`) so the new five are compared with it. */
export function moreSetDocProblems(order, body) {
  const asked = moreSetsOf(order).length;
  const earlier = (Array.isArray(body?.earlierSets) ? body.earlierSets : [])
    .flat();
  const out = [];
  if (asked > 0 && earlier.length === 0) {
    out.push('the client asked for another set of five: the document '
      + 'holds the first set (`earlierSets`) so the new five are checked '
      + 'to differ from it');
  }
  return out;
}

/** The concepts of the sets the client turned down. */
export const earlierOf = (body) => (Array.isArray(body?.earlierSets)
  ? body.earlierSets : []).flat();
