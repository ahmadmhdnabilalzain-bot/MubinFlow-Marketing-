// LEDGER 4xm: once a card is picked the site runs straight through. The
// card states its motion, so no step stops to ask for it again; a film
// is made only where the client asked for one.
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardNext, cardSequence } from './lib/card-path.mjs';
import { stateOf } from './lib/website-state.mjs';

const picked = { conceptPath: 'cards', ownSite: true,
  picks: [{ pick: 'card-s-3' }], ownerPick: { ids: ['card-s-3'],
    card: { id: 'card-s-3' } },
  signed: ['concept-cards', 'card-preview', 'website-concept',
    'website-concept-pictures', 'website-visuals', 'website-design'] };

test('after the design comes the build, with nobody asked', () => {
  assert.equal(cardNext(picked).step, 'website-build');
  assert.ok(!cardSequence(picked).some((s) => /motion/.test(s)));
});

test('a film the client asked for is still made first', () => {
  const film = { ...picked, motion: { motion: 'animated' } };
  assert.equal(cardNext(film).step, 'website-motion');
  assert.ok(cardSequence(film).includes('website-motion'));
  assert.equal(cardNext({ ...picked, motion: { motion: 'static' } }).step,
    'website-build');
});

test('the order\'s own state names no motion choice', () => {
  assert.doesNotMatch(JSON.stringify(stateOf(picked)), /motion/);
});
