// The order of rules reaches every agent before it works.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { RULE_ORDER } from './lib/rule-order.mjs';

const read = (rel) => fs.readFileSync(new URL(`../${rel}`, import.meta.url),
  'utf8').replace(/\s+/g, ' ');
const WANT = RULE_ORDER.join(' ').replace(/\s+/g, ' ');

test('every role has the order of rules', () => {
  const ids = JSON.parse(fs.readFileSync(new URL('../org/org.json',
    import.meta.url), 'utf8')).agents.map((a) => a.id);
  assert.ok(ids.length > 0);
  for (const id of ids) {
    assert.ok(read(`agents/${id}/agent.md`).includes(WANT), id);
  }
});

test('the rules-in-force list opens with the order of rules', () => {
  const head = read('docs/ledger/rules-in-force.md').split('- 1a:')[0];
  assert.ok(head.includes(WANT));
});

test('the cards of 4bq and 4br give the talk no script (5by)', () => {
  const { card, more } = JSON.parse(fs.readFileSync(
    new URL('../org/ledger-scope.json', import.meta.url), 'utf8'));
  const said = (id) => [...card[id], ...(more[id] ?? []).flat()].join(' ');
  assert.doesNotMatch(said('4bq') + said('4br'), /\?|still ask/i);
  assert.match(said('4bq'), /open talk.*5by/);
  assert.match(said('4br'), /only for .*set-up screen.*never a script/);
  assert.match(read('org/settled/README.md'),
    /The talk and the set-up screen/);
});
