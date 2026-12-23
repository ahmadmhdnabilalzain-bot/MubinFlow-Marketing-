// LEDGER 4za: a count that breaks nothing is not refused or cut.
import assert from 'node:assert/strict';
import test from 'node:test';
import { beatsRefusal } from './lib/beat-cuts.mjs';
import { sanitise } from './lib/comment-reading.mjs';
import { castAge } from './lib/people-age.mjs';
import { checkPremium, PREMIUM_MIN } from './media-review.mjs';

const nine = Array.from({ length: 9 }, (_, i) => i);

test('a person older than a hundred is cast; a minor never is', () => {
  assert.equal(castAge({ age: 101 }), 101);
  assert.throws(() => castAge({ age: 20 }));
  assert.throws(() => castAge({ age: 30.5 }));
});

test('more reference shots than five are judged against', () => {
  assert.equal(checkPremium('picture', 'abcdefg'.split('')), true);
  assert.throws(() => checkPremium('picture', ['a']), /at least/);
  assert.equal(PREMIUM_MIN, 3);
});

test('a long edit keeps every cut it was given', () => {
  const cuts = Array.from({ length: 30 }, (_, i) => i + 1);
  const why = beatsRefusal({ bed: 'pulse-120', cuts });
  assert.ok(!why?.length, String(why));
});

test('every wish of a long comment is kept', () => {
  const out = sanitise({ wishes: nine.map((i) => ({
    say: `Keep picture ${i} calm.` })),
    facts: nine.map((i) => `We open branch ${i} on Sundays.`) });
  assert.equal(out.wishes.length, 9);
  assert.equal(out.facts.length, 9);
});
