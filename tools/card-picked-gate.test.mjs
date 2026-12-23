// A picked card is written from its card and brief: the business read is
// not asked of the concept, and of the concept only (LEDGER 4jz, 4yg).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { gateProblems } from './lib/step-gates.mjs';

const ctx = { cardPicked: true, agents: [] };
const read = (artifact) => gateProblems({ artifact }, ctx)
  .filter((x) => /business read/.test(x));

test('only the concept of a picked card skips the business read', () => {
  assert.deepEqual(read('website-concept'), []);
  assert.equal(read('website-design').length, 1);
});
