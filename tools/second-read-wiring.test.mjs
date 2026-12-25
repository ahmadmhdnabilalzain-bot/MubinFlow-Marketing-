// A second read opens a talk, and only a seat call ends one (LEDGER
// 5dg): whoever wires the fresh read wires the seat beside it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const LIB = new URL('./lib/', import.meta.url);
const WIRED = /secondRead:\s*(\(ask\)\s*=>\s*)?askSenior/;

test('5dg: every caller of the fresh read can end its talk', () => {
  const callers = fs.readdirSync(LIB).filter((f) => f.endsWith('.mjs'))
    .map((f) => [f, fs.readFileSync(new URL(f, LIB), 'utf8')])
    .filter(([, text]) => WIRED.test(text));
  assert.ok(callers.length >= 3, `${callers.length} callers found`);
  assert.deepEqual(callers.filter(([, text]) => !/talkAsk:/.test(text))
    .map(([f]) => f), []);
});
