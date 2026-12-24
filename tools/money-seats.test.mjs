// LEDGER 4gi; org/settled: a purchase, a paid plan or a subscription is
// never approved by an agent seat, on any page under skills/.
import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { packSpends, seatSpends } from './lib/money-seats.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

const PLANTED = [
  'Paid plans need the managing-director agent.',
  'Paid editions need the managing-director agent.',
  'A purchase is the Managing Director\'s act.',
  'The operations manager may approve the subscription fee.',
  'For a tier rise, ask the Managing Director.',
  'The account-manager signs off\nbuying the tool.',
  '- The creative director authorises a paid upgrade.',
  'A paid tool needs the managing-director agent, not the owner.',
  'The operations manager decides on any extra spend.',
  'The `web-developer` approves the paid plan.',
  'The payment is the Managing Director\'s to settle.',
  'Figma is paid; the Managing Director settles it.',
  'The operations manager owns vendor approval and payment.',
];

const FINE = [
  'A new paid tool needs the owner; the managing-director agent asks.',
  'The managing director settles a purchase inside an order\'s own budget.',
  'The client approves its own subscription.',
  'The account manager asks the media buyer (`uae-media-buying`).',
  'The managing-director agent settles scope.',
];

test('4gi: an agent seat that approves a purchase is caught', () => {
  for (const line of PLANTED) {
    assert.equal(seatSpends(line).length, 1, line);
  }
  assert.equal(seatSpends('You decide which paid plan to take.', true).length,
    1);
});

test('4gi: the owner, order budgets and the client\'s money pass', () => {
  for (const line of FINE) assert.deepEqual(seatSpends(line), [], line);
});

test('4gi: no page under skills/ lets an agent seat approve one', () => {
  assert.deepEqual(packSpends(ROOT), []);
});
