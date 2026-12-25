// 5ca, the lead's ruling: while a price is not set, a figure of ours is
// refused in any sentence of an agent's message. A figure found in what
// the client wrote or sent is theirs and stays.
import test from 'node:test';
import assert from 'node:assert/strict';
import { clientTextFaults } from './lib/owner-terms-gate.mjs';

const ids = (t, theirs) => clientTextFaults(t, 'reply', theirs)
  .map((f) => f.id);

const OURS = ['It is AED 5,000.', 'Around 5k dirhams.',
  'Roughly five thousand dirhams.', 'It comes to 5,000.', 
  'Yes, 5,000.', 'نعم، ٥٠٠٠.',
  'Think of 8,000 Dhs.', 'AED 0.',
  'إنه ٥٠٠٠ درهم.', 'حوالي 5 آلاف درهم.', 'تقريباً خمسة آلاف درهم.',
  'ثمانية آلاف درهم إماراتي.'];

test('a figure of ours is refused, whatever the sentence', () => {
  for (const t of OURS) assert.ok(ids(t).includes('4qq/4qy'), t);
  assert.ok(ids('It is AED 5,000.', ['My budget is AED 3,000.'])
    .includes('4qq/4qy'));
});

const TRUE = [
  ['Your budget of AED 3,000 a month is noted.',
    ['My budget is three thousand dirhams a month.']],
  ['You sell the large cake at 150 dirhams, so we show it.',
    ['[the client uploaded menu.pdf: large cake AED 150]']],
  ['The package holds 12 pieces a month, from 2026.', []],
  ['You have 2,500 followers, a good base to build on.', []],
  ['ميزانيتكم ٣٠٠٠ درهم شهرياً.', ['ميزانيتي ثلاثة آلاف درهم.']],
  ['السعر لم يُحدد بعد، وسترونه قبل الدفع.', []],
];

test('six true sentences pass, in both languages', () => {
  for (const [t, theirs] of TRUE) {
    assert.deepEqual(ids(t, theirs), [], t);
  }
});

test('ad spend paid to the platform, as a suggestion, is not our price', () => {
  for (const t of [
    'We suggest AED 50 a day, paid to Google from your own card.',
    'As a suggestion, spend AED 1,500 a month on Meta; you pay Meta.',
    'نقترح ٥٠ درهماً يومياً تُدفع إلى ميتا من حسابكم.',
  ]) assert.deepEqual(ids(t), [], t);
  for (const t of ['It is AED 1,500 a month on Meta.',
    'We suggest AED 1,500 for our fee, and Meta is extra.',
    'We suggest AED 1,500.']) assert.ok(ids(t).includes('4qq/4qy'), t);
});

test('a mail may state the client\'s own ad money', () => {
  const f = (t) => clientTextFaults(t, 'mail').map((x) => x.id);
  assert.deepEqual(f('Budget: AED 3000 in all: Meta up to AED 50 a day.'),
    []);
  assert.deepEqual(f('It uses AED 6000 of the AED 12000 you approved.'), []);
  assert.ok(f('Our fee is AED 3000, within your budget.')
    .includes('4qq/4qy'));
});

test('mails and briefs follow the same rule', () => {
  for (const where of ['mail', 'brief']) {
    const f = (t, theirs) => clientTextFaults(t, where, theirs)
      .map((x) => x.id);
    assert.ok(f('It is AED 5,000.').includes('4qq/4qy'), where);
    assert.deepEqual(f('Your budget is AED 3,000 a month.',
      ['My budget is AED 3,000.']), [], where);
  }
});
