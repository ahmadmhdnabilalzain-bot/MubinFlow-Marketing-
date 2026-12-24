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
