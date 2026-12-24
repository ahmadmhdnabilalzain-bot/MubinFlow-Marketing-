// Settled answers S01, S02, S06: the two content package prices may be
// told and no other; no pick lock on websites; one free round on a
// social piece.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ownerTermsBlock } from './lib/build-role.mjs';
import { ownerTermsFaults } from './lib/owner-terms-gate.mjs';

const ids = (t) => ownerTermsFaults(t).map((f) => f.id);

test('the two content packages may be told', () => {
  assert.deepEqual(ids('The package is AED 5,000 for 16 pieces a month.'),
    []);
  assert.deepEqual(ids('Our larger package: AED 8,000 a month, 30 pieces.'),
    []);
});

test('no other price is told', () => {
  for (const t of ['The logo package price is AED 1,500.',
    'The package price is AED 9,000 for 30 pieces.',
    'The website fee is AED 5,000.',
    'We can give you a discount on the AED 5,000 package.']) {
    assert.ok(ids(t).includes('4qq/4qy'), t);
  }
});

test('the owner terms say so, with no lock and one social round', () => {
  const block = ownerTermsBlock().replace(/\s+/g, ' ');
  // 5ca: the terms tell no figure
  assert.match(block, /State no price figure/);
  assert.doesNotMatch(block, /AED ?[58],000/);
  assert.doesNotMatch(block, /5-minute|locked/);
  assert.match(block, /social piece gets one free round/i);
  assert.doesNotMatch(block, /social included, get two/);
});
