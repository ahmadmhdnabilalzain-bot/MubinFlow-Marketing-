// LEDGER 5dp: after a manager's ruling a seat does not refuse it; "not
// confirmed" only means something is not clear yet, and is answered.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const FILES = ['packages/runner/src/intake-ruler.ts',
  'packages/runner/src/guide-agents.ts'];
/** The words of a source file, its string pieces joined. */
const words = (s) => s.replace(/["']\s*\n\s*\+\s*["']/g, '')
  .replace(/\s+/g, ' ');
const faults = (text) => [
  ...(/why not|only if you accept/i.test(text) ? ['lets it refuse'] : []),
  ...(/not clear yet/i.test(text) ? [] : ['no way to ask']),
];

for (const f of FILES) {
  test(`5dp: the ruling ask in ${f} allows a question, not a no`, () => {
    assert.deepEqual(faults(words(fs.readFileSync(f, 'utf8'))), []);
  });
}

test('planted: the old ask is seen', () => {
  assert.equal(faults('what you now do or why not').length, 2);
});
