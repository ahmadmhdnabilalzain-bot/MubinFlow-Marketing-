// A second read opens a talk, and only a seat call ends one (LEDGER
// 5dg): whoever wires the fresh read wires the seat beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { callers, unended } from './lib/second-read-wiring.mjs';

const LIB = new URL('./lib/', import.meta.url);
const lib = () => fs.readdirSync(LIB).filter((f) => f.endsWith('.mjs'))
  .map((f) => [f, fs.readFileSync(new URL(f, LIB), 'utf8')]);

test('5dg: every caller of the fresh read can end its talk', () => {
  const files = lib();
  const found = callers(files).length;
  assert.ok(found >= 3, `${found} callers found`);
  assert.deepEqual(unended(files), []);
});

test('5dg: planted: a caller with no seat to end it is named', () => {
  assert.deepEqual(unended([['bad.mjs', 'x({ secondRead: askSenior });'],
    ['good.mjs', 'x({ secondRead: askSenior, talkAsk: seat });']]),
  ['bad.mjs']);
});
