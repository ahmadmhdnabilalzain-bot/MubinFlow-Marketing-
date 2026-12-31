// Whoever is told of a point gets its words, never "undefined": all five
// parts, or what is wrong where only that was said.
import test from 'node:test';
import assert from 'node:assert/strict';
import { ownOf, returnedOf } from './lib/make-text.mjs';
import { listed, pointsOf } from './lib/site-copy-points.mjs';
import { pointWords } from './lib/point-words.mjs';
import { marketingPointWords }
  from '../packages/contract/src/marketing-points.ts';

const PARTS = { where: 'The first line.', wrong: 'It reads as translated.',
  becomes: 'It reads as said here.', how: 'Use everyday words.',
  stays: 'Every other line.' };
const envelope = (point) => ({ version: 1, status: 'changes-requested',
  openItems: [], reviews: [], builtFrom: [], ledger: [{ id: 'g1-1',
    by: 'gulf-reader', kind: 'blocking', state: 'open', version: 1,
    ...point }] });
const told = (e) => [ownOf(e, 'gulf-reader').back.own[0],
  returnedOf(e).back.blocking[0], listed(pointsOf(e, {}))];

test('a point in five parts is told in full', () => {
  const lines = told(envelope(PARTS));
  assert.equal(lines.length, 3);
  for (const line of lines) {
    assert.match(line, /It reads as translated\. Where: The first line\./);
    assert.match(line, /How: Use everyday words/);
    assert.doesNotMatch(line, /undefined/);
  }
});

test('a point that says only what is wrong is told as that', () => {
  const lines = told(envelope({ wrong: 'Too long.' }));
  assert.equal(lines.length, 3);
  for (const line of lines) {
    assert.match(line, /g1-1.*Too long\./);
  }
});

test('plain node says what the contract says', () => {
  for (const p of [PARTS, { ...PARTS, wrong: 'Stiff. ' },
    { wrong: 'Too long.' }, {}]) {
    assert.equal(pointWords(p), marketingPointWords(p));
  }
});
