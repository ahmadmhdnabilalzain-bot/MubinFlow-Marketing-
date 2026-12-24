// Which concepts must be here (LEDGER 4yg): the loop's five, or, on an
// order whose owner picked a concept card, that one card and no other.
// Every step that counts, indexes or picks a concept asks here. The
// card pick is the order's pick: it is recorded once, never asked again.
// The contract's twin is `marketing-concept-set.ts`.
import { keepShown } from './option-keep.mjs';
import { ownerJudges } from './judge-by.mjs';

export const CONCEPT_COUNT = 5;
const PICTURES = 'website-concept-pictures';
const list = (v) => (Array.isArray(v) ? v : []);

export const cardPickOf = (order) => order?.ownerPick?.card;

/** The app's picks that still count: not those of a round set aside
 * for new concepts (`pastPicks`). */
export const livePicks = (order) => list(order?.picks).filter((p) => !list(
  order.pastPicks).some((o) => o.card?.id === p.pick && o.at === p.at));

/** The one reader of the pick. A card order stores it as the card pick
 * (`ownerPick.card`); an app order filed before that form holds only
 * `picks`, read here as the older form. */
export const pickedIdOf = (order) => cardPickOf(order)?.id
  ?? (order?.conceptPath === 'cards'
    ? livePicks(order).at(-1)?.pick ?? null : null);

/** Whether a bench of five is judged: never on our own site's owner
 * path, never for a picked card, which is one concept. */
export const benchOfFive = (order) => !ownerJudges(order)
  && !cardPickOf(order);

/** How many approved concepts the order's documents hold. */
export const approvedCount = (order) => (pickedIdOf(order)
  ? 1 : CONCEPT_COUNT);

/** The card pick in the shape of a pick among the pictures. */
function asPick(order) {
  const id = pickedIdOf(order);
  const { by, words, at } = order.ownerPick;
  return { pick: id, order: [id], turnedDown: [], comments: words,
    by: { name: by, role: order.job === 'client' ? 'client' : 'owner' },
    at };
}

/** The order with its card pick on file as `picks`; as it was when it
 * has no card or a pick that still counts is there. A set-aside round's
 * pick is replaced (it stays in `pastPicks` and `shown`). */
export function withCardPick(order) {
  if (!cardPickOf(order) || livePicks(order).length > 0) return order;
  const p = asPick(order);
  return keepShown({ ...order, picks: [p] }, PICTURES, p.order, p.pick,
    p.at);
}

/** Why a pictures document does not hold the concepts the order must:
 * a card order holds its card alone and says so; no other says so. */
export function conceptSetFaults(order, body) {
  const id = pickedIdOf(order);
  if (!id) {
    return body?.cardPick ? ['concepts: the document names a card, the '
      + 'order picked no card'] : [];
  }
  if (body?.cardPick?.id !== id) {
    return [`concepts: \`cardPick\` is exactly {"id":"${id}"}, the card `
      + 'the owner picked'];
  }
  return list(body.concepts).map((c) => c.id).join() === id ? []
    : [`concepts: exactly the picked card ${id}, no other concept`];
}

/** Why a concept document about to be signed is not the picked
 * card's: an expansion of an earlier card stays on file after a
 * re-pick. [] on an order without a card. */
export function conceptDocFaults(order, body) {
  const id = pickedIdOf(order);
  return !id || list(body?.landingConcepts).map((c) => c.id).join() === id
    ? [] : [`concepts: this concept is not the picked card ${id}; make `
      + 'website-concept again'];
}

/** Why a record names another design than the card; [] otherwise. */
export function cardDesignFaults(order, rec) {
  const id = pickedIdOf(order);
  return !id || !rec?.design || rec.design === id ? []
    : [`${rec.artifact ?? 'website-build'}: it builds ${rec.design}, the `
      + `pick is ${id}`];
}

/** Why `card` may not be picked over what the order already holds. */
export function repickFaults(order, card) {
  // five concepts signed with no card: no card is picked over them
  const had = livePicks(order).at(-1)?.pick
    ?? (list(order?.signed).includes('website-concept')
      ? pickedIdOf(order) ?? 'a concept of five' : null);
  return had && had !== card ? [`owner-pick: ${had} is already picked and `
    + 'built on; it is not picked again'] : [];
}
