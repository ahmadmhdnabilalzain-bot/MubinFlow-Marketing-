// The read-back seat is told to keep every name within one page, and a
// planted omission of a coming product is still a fault.
import test from 'node:test';
import assert from 'node:assert/strict';
import { summaryProblems, taskOf } from './lib/read-back.mjs';

const facts = { colours: ['10151C'], live: ['MubinFlow - Insurance'],
  coming: ['MubinFlow - Legal', 'MubinFlow - F&B'] };
const page = (extra) => `MubinFlow - Insurance is live. 10151C. ${extra} `
  + 'x'.repeat(60);

test('the prompt asks for compact lines of names that fit the limit', () => {
  const { system } = taskOf({ intake: { file: '/nonexistent' } });
  assert.match(system, /one compact line of names only/);
  assert.match(system, /one short sentence/);
});

test('a planted omission of a coming product is a fault', () => {
  const ar = 'ملخص عربي طويل بما يكفي لاجتياز فحص الطول الأدنى للصفحة';
  const ok = summaryProblems({ en: page('Coming soon: MubinFlow - Legal, '
    + 'MubinFlow - F&B.'), ar: `${ar} 10151C` }, facts);
  assert.deepEqual(ok, []);
  const bad = summaryProblems({ en: page('Coming soon: MubinFlow - Legal.'),
    ar: `${ar} 10151C` }, facts);
  assert.deepEqual(bad, ['the en summary does not state "MubinFlow - F&B"']);
});
