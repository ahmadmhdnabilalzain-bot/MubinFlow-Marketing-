import assert from 'node:assert/strict';
import test from 'node:test';
import { checkLines, spell } from './arabic-check.mjs';

// a line whose Arabic words are one letter or glued to a slot has no
// word for the dictionary: hunspell answers it with a bare blank line
const lines = [{ id: 'first', ar: 'دبي' }, { id: 'no-words', ar: 'و {name}' },
  { id: 'wrong', ar: 'مدرسهه' }, { id: 'last', ar: 'دبي' }];

test('a spelling miss is filed on the line that holds the word', (t) => {
  const s = spell(lines);
  if (!s.ran) return t.skip(`hunspell did not run: ${s.why}`);
  assert.deepEqual(s.misses.map((m) => m.length), [0, 0, 1, 0]);
  const spelling = checkLines(lines, { allow: new Set() }).findings
    .filter((f) => f.source === 'hunspell').map((f) => f.line);
  assert.deepEqual(spelling, ['wrong']);
});
