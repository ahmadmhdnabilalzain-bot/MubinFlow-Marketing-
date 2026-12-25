// No exam floor is met by a repeat (measure in lib/exam-repeats.mjs). The
// pairs older than 25 Dec are listed; the list only shrinks.
// Run: lab/w-services-landed/exam-repeats.txt
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { allRepeats, repeats } from './lib/exam-repeats.mjs';

const listed = JSON.parse(fs.readFileSync('org/exam-repeats-listed.json',
  'utf8'));

test('no exam file repeats a question, beyond the listed old ones', () => {
  const found = allRepeats();
  assert.deepEqual(found.filter((p) => !listed.includes(p)), []);
  assert.deepEqual(listed.filter((p) => !found.includes(p)), [],
    'mended pairs leave the list');
});

test('a planted repeat and a reworded one are caught', () => {
  const q = (id, t, k) => `### ${id}\n${t}\n\nExpected: ${k}\n\n`;
  const a = q('Q1', 'How many words fit a fifteen second cut?', 'About 32.');
  const b = q('Q2', 'How many words does a fifteen second cut fit?', 'So.');
  const c = q('Q3', 'Who owns the client stock licence?', 'The client.');
  assert.deepEqual(repeats(a + b + c), ['Q1~Q2']);
});
