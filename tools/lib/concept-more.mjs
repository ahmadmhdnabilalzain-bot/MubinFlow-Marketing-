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
  + 'available: there is no third set. Say which one concept to adjust '
  + 'and what to change (LEDGER 4rq).';
export const ADJUST_KIND = 'concept-adjust';

const changes = (order) => amendmentsOf(order).flatMap((a) => a.changes);

/** The "none of these" requests the order already holds. */
export const moreSetsOf = (order) => changes(order).filter((c) =>
  c.kind === SET_KIND);

/** Revision rounds the amendments used: a request for another set of
 * five is never one (the owner's rule), so it is left out. */
export const roundsUsed = (order) => amendmentsOf(order).filter((a) =>
  a.changes.some((c) => c.kind !== SET_KIND && c.kind !== ADJUST_KIND))
  .length;

/** The concept ids the client asked to adjust (LEDGER 4rq), oldest
 * first: each amendment names one concept of either set and the change. */
export const adjustedIds = (order) => [...new Set(changes(order).filter(
  (c) => c.kind === ADJUST_KIND).map((c) => c.name))];

/** Why an adjustment is refused; [] when it stands, or when `list`
 * holds none. It names one concept and the change, and is filed alone;
 * it is not a revision round, and not a third set. */
export function adjustProblems(list) {
  const mine = list.filter((c) => c?.kind === ADJUST_KIND);
  if (mine.length === 0) return [];
  const out = [];
  if (list.length !== 1) out.push('an adjustment names one concept and '
    + 'one change, and is filed alone');
  const [c] = mine;
  if (c.action !== 'change') out.push('an adjustment is a "change"');
  if (!/^[\w-]{1,60}$/.test(String(c.name ?? '').trim())) {
    out.push('an adjustment names the concept by its id');
  }
  if (typeof c.to !== 'string' || c.to.trim() === '') {
    out.push('an adjustment says the change ("to")');
  }
  return out;
}

/** Why the document does not keep the concept an adjustment names: it
 * keeps its id, in the five or in the set the client turned down. */
export function adjustDocProblems(order, body) {
  const have = new Set([...(Array.isArray(body?.landingConcepts)
    ? body.landingConcepts : []), ...earlierOf(body)].map((c) => c.id));
  return adjustedIds(order).filter((id) => !have.has(id)).map((id) =>
    `the client asked to adjust concept ${id}: it keeps its id, and the `
    + 'document no longer holds it');
}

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
export function earlierOf(body) {
  return (Array.isArray(body?.earlierSets) ? body.earlierSets : []).flat();
}
