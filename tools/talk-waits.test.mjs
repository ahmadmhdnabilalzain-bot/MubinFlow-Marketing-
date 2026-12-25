// A ruled talk the run leaves open names the code that starts its change,
// or that holds it once both paid makes are spent (LEDGER 5dp).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { waitFaults } from './lib/talk-waits.mjs';

const open = { id: 'a', ruled: 1, talk: { stands: false } };
const row = { id: 'a', file: 'x.mjs', line: 'start()', reason: 'starts it' };
const has = () => '  start();\n';

test('a ruled talk left open with no row fails', () => {
  assert.deepEqual(waitFaults([open], [], has),
    ['a: a ruling whose change nothing starts']);
});

test('a row holds only while its line and its reason are there', () => {
  assert.deepEqual(waitFaults([open], [row], has), []);
  assert.equal(waitFaults([open], [row], () => '').length, 1);
  assert.equal(waitFaults([open], [{ ...row, reason: ' ' }], has).length, 1);
});

test('an acted or unruled talk needs no row, and keeps none', () => {
  const acted = { id: 'a', ruled: 1, talk: { acted: 'now' } };
  assert.deepEqual(waitFaults([acted, { id: 'b', ruled: 0 }], [], has), []);
  assert.deepEqual(waitFaults([acted], [row], has),
    ['a: listed, but it no longer waits']);
});
