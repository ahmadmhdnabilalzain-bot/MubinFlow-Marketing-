// Settled answers S01, S02, S06: the two content package prices may be
// told and no other; no pick lock on websites; one free round on a
// social piece.
import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { ownerTermsLines } from './lib/build-role.mjs';

// the figures are a frozen table: the real one holds none (5ca)
process.env.MARKETING_PRICES_FILE = fileURLToPath(new URL(
  '../packages/engine/tests/marketing/frozen-prices.json',
  import.meta.url));
const { ownerTermsFaults } = await import('./lib/owner-terms-gate.mjs');

const ids = (t) => ownerTermsFaults(t).map((f) => f.id);

test('the two content packages may be told', () => {
  assert.deepEqual(ids('The package is AED 5,000 for 12 pieces a month.'),
    []);
  assert.deepEqual(ids('Our larger package: AED 8,000 a month, 24 pieces.'),
    []);
});

test('no other price is told', () => {
  for (const t of ['The logo package price is AED 1,500.',
    'The package price is AED 9,000 for 24 pieces.',
    'The website fee is AED 5,000.',
    'We can give you a discount on the AED 5,000 package.']) {
    assert.ok(ids(t).includes('4qq/4qy'), t);
  }
});

test('nothing we sell is called free (5ca)', () => {
  for (const t of ['The website is free.', 'The package comes free.',
    'الباقة مجانية لكم.']) {
    assert.ok(ids(t).includes('4qq/4qy'), t);
  }
  assert.deepEqual(ids('The first round of changes is free.'), []);
});

test('the owner terms say so, with no lock and one social round', () => {
  const block = ownerTermsLines().join('\n').replace(/\s+/g, ' ');
  // 5ca: no figure in the standing text, and none told while not set
  assert.match(block, /never a figure, a 0 or "free"/);
  assert.doesNotMatch(block, /AED \d/);
  assert.doesNotMatch(block, /5-minute|locked/);
  assert.match(block, /social piece gets one free round/i);
  assert.doesNotMatch(block, /social included, get two/);
});
