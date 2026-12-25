// A row passes only when both planted runs gave a result: a run that
// crashed or hung proves nothing (LEDGER 5dp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { verdictOf } from './lib/talk-verdict.mjs';

const mark = { ruled: 1, reached: 1, talk: { stands: false } };
const same = { ruled: 1, talk: { stands: false } };

test('the maker got the ruling and an unchanged piece is not taken', () => {
  assert.equal(verdictOf(mark, same), 'PASS');
});

test('a second run that crashed or hung is no pass', () => {
  assert.match(verdictOf(mark, { ruled: 0, error: 'killed' }),
    /^NOT PROVEN the unchanged run gave no ruling killed/);
});
