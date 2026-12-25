// What we no longer make may be named in a pack only where
// tools/lib/removed-items-allowed.json gives the file, the number of
// lines and the reason. A new line, or a new file, fails here.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { ALLOWED, lineCounts, packCounts, problems }
  from './lib/removed-items.mjs';

test('planted: the words are found, ordinary words are not', () => {
  for (const text of ['a brochure', 'two flyers', 'a leaflet', 'podcasts',
    'a press ad', 'the roll-up', 'company profile', 'vehicle wrap',
    'a booklet', 'annual report', 'signage', 'the livery',
    'packaging design', 'menu design', 'a trade show', 'exhibition stand']) {
    assert.equal(lineCounts(text), 1, text);
  }
  assert.equal(lineCounts('delivery, a site menu, the pack catalogue'), 0);
});

test('planted: a new line, a new file and a stale row fail', () => {
  const allowed = { rows: { 'skills/a/x.md': [1, 'r'],
    'skills/a/gone.md': [1, 'r'] }, reasons: { r: 'why' } };
  assert.deepEqual(problems({ 'skills/a/x.md': 2, 'skills/b.md': 1 },
    allowed), ['skills/a/x.md: 2 lines, 1 allowed',
    'skills/b.md: 1 lines, 0 allowed',
    'skills/a/gone.md: 0 lines, 1 allowed']);
  assert.deepEqual(problems({}, { rows: { 'skills/q.md': [0, 'z'] },
    reasons: {} }), ['skills/q.md: no reason z']);
});

test('every pack line naming a removed item is allowed with a reason',
  () => assert.deepEqual(problems(packCounts(), ALLOWED), []));
