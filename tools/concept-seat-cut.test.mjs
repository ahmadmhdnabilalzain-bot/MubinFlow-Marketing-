// Nothing is sent twice, and our task and gates are capped; the order's
// own words are never cut.
import test from 'node:test';
import assert from 'node:assert/strict';
import { unrepeated } from './lib/rule-binding.mjs';
import { ownTokens } from './lib/make-concept.mjs';

test('a paragraph already sent is not sent again', () => {
  const long = 'A rule of the house, said once. '.repeat(10).trim();
  const got = unrepeated(`new words\n\n${long}\n\nlast`, `top\n\n${long}`);
  assert.equal(got, 'new words\n\nlast');
  assert.equal(unrepeated('short\n\nshort', 'short'), 'short\n\nshort');
});

test('our task and gates are capped; the order\'s words are not counted',
  () => {
    const words = 'w'.repeat(400_000);
    assert.ok(ownTokens(`task ${words} gates`, [words]) < 5000);
    assert.throws(() => ownTokens('t'.repeat(60_000), []),
      /task and gates are \d+ tokens, over the 20000/);
  });
