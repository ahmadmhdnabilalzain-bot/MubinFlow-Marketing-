// The card path in the website flow (LEDGER 4yg, 4yc): the steps of an
// order marked `conceptPath: 'cards'` (every order the app opens), and
// what stands for the old path's inputs on it: the card pictures for the
// concept pictures; no council, no five-wide concept preview. An order
// without the mark keeps the old path untouched.
const list = (v) => (Array.isArray(v) ? v : []);

export const CARD_MARK = 'cards';
export const CARD_STEPS = ['concept-cards', 'card-preview'];

export const onCardPath = (order) => order?.conceptPath === CARD_MARK;

/** The card path's order of steps, the client's moves among them. */
export const CARD_SEQUENCE = ['brief-confirm', 'payment', 'concept-cards',
  'card-preview', 'pick', 'website-concept', 'website-visuals',
  'website-design', 'website-motion-choice', 'website-motion',
  'website-build', 'approve', 'hosting', 'launch'];

const AFTER = ['website-visuals', 'website-design', 'website-motion'];
const WHY = {
  'concept-cards': 'the signed brief is in: the writers draft the cards',
  'card-preview': 'every shown card gets its first-screen picture (4yh)',
  'pick': 'the client picks one of the cards shown (4yc)',
  'website-concept': 'only the picked card is written out in full',
  'website-build': 'the concept stands',
};
const step = (s) => ({ step: s, why: WHY[s] ?? 'the concept stands' });

/** What a card order does next, once its brand is settled. */
export function cardNext(order) {
  const signed = list(order.signed);
  const open = CARD_STEPS.find((s) => !signed.includes(s));
  if (open) return step(open);
  if (list(order.picks).length === 0) return step('pick');
  if (!signed.includes('website-concept')) return step('website-concept');
  const still = order.motion?.motion === 'static';
  return step(AFTER.find((s) => !signed.includes(s)
    && !(still && s === 'website-motion')) ?? 'website-build');
}

const STANDS_FOR = { 'website-concept-pictures': 'card-preview',
  'council-record': null, 'concept-preview': null };

/** A lifecycle row's needs as a card order meets them. */
export const cardNeeds = (needs) => needs.map((n) => (n in STANDS_FOR
  ? STANDS_FOR[n] : n)).filter(Boolean);
