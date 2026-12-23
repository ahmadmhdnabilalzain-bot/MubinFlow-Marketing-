// The protocol never prices from our own cost.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const flat = fs.readFileSync(new URL(
  '../protocol/operating-protocol.md', import.meta.url), 'utf8')
  .replace(/\s+/g, ' ');

test('no multiplier or formula prices anything', () => {
  assert.doesNotMatch(flat, /sheet ?[x×] ?5|multiplied by 5/i);
  assert.doesNotMatch(flat, /price by the formula/i);
});

test('the rule in force is stated', () => {
  assert.match(flat, /A client's price never follows our cost/);
  assert.match(flat, /no client sees our cost/);
  assert.match(flat, /set price list/);
});
