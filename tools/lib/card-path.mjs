// The card path in the website flow (LEDGER 4yg, 4yc): the steps of an
// order marked `conceptPath: 'cards'` (every order the app opens) or
// picked on a card, and what drops of the old path's inputs on it: the
// council and the five-wide concept preview. The concept pictures step
// stays and code fills it with the card's own picture. An order without
// the mark or a card keeps the old path untouched.
import { cardPickOf, livePicks, pickedIdOf } from './concept-set.mjs';
const list = (v) => (Array.isArray(v) ? v : []);

export const CARD_MARK = 'cards';
export const CARD_STEPS = ['concept-cards', 'card-preview'];

export const onCardPath = (order) => order?.conceptPath === CARD_MARK
  || Boolean(cardPickOf(order));

/** A film is made only where the client asked for one (`3d`, `animated`).
 * A card states its own motion, which the build writes in code, so the
 * pick is that choice: nobody is asked again and nothing waits (4xm). */
export const filmAsked = (order) => ['film', 'made-3d']
  .includes(order?.motion?.motion);
const FILM = ['website-motion-choice', 'website-motion'];

/** The card path's steps for one order. */
export const cardSequence = (order) => CARD_SEQUENCE
  .filter((s) => filmAsked(order) || !FILM.includes(s));

/** The card path's order of steps, the client's moves among them. */
export const CARD_SEQUENCE = ['brief-confirm', 'payment', 'concept-cards',
  'card-preview', 'pick', 'website-concept',
  'website-concept-pictures', 'website-visuals', 'website-design',
  'website-motion-choice', 'website-motion',
  'website-build', 'build-match', 'bar-compare',
  'approve', 'hosting', 'launch'];

const AFTER = ['website-concept-pictures', 'website-visuals',
  'website-design', 'website-motion'];
const WHY = {
  'concept-cards': 'the signed brief is in: the writers draft the cards',
  'card-preview': 'every shown card gets its first-screen picture (4yh)',
  'pick': 'the client picks one of the cards shown (4yc)',
  'website-concept': 'only the picked card is written out in full',
  'website-concept-pictures': 'the picture the client picked is filed',
  'website-build': 'the concept stands',
};
const step = (s) => ({ step: s, why: WHY[s] ?? 'the concept stands' });

/** What a card order does next, once its brand is settled. */
export function cardNext(order) {
  const signed = list(order.signed);
  // a picked card was drafted, pictured and seen: nothing before it
  if (!pickedIdOf(order)) {
    const open = CARD_STEPS.find((s) => !signed.includes(s));
    if (open) return step(open);
    if (livePicks(order).length === 0) return step('pick');
  }
  if (!signed.includes('website-concept')) return step('website-concept');
  return step(AFTER.find((s) => !signed.includes(s)
    && (filmAsked(order) || s !== 'website-motion')) ?? 'website-build');
}

const STANDS_FOR = { 'council-record': null, 'concept-preview': null,
  // the card states its motion: the pick is that choice
  'website-motion-choice': null };

/** A lifecycle row's needs as a card order meets them. */
export const cardNeeds = (needs) => needs.map((n) => (n in STANDS_FOR
  ? STANDS_FOR[n] : n)).filter(Boolean);
