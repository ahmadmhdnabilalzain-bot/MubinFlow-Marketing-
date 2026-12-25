// Conversion exams kept after the five services: each old file keeps the
// questions whose key still stands, word for word; the count is its floor.
// Run: lab/w-services-landed/landed-cro-kept.txt
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const PACK = 'skills/cro-specialist';
const FLOORS = {
  'd16-questions': 2,
  'd38-questions-2': 13,
  'd38-questions': 10,
  'd62-questions-2': 1,
  'd62-questions': 2,
  'questions-bar': 7,
};

for (const [name, floor] of Object.entries(FLOORS)) {
  test(`${name}: ${floor} questions, each naming a page`, () => {
    const text = fs.readFileSync(`evals/cro-specialist/${name}.md`, 'utf8');
    const blocks = text.split(/^### /m).slice(1);
    assert.ok(blocks.length >= floor, `${blocks.length} questions`);
    for (const b of blocks) {
      const page = b.replace(/\s+/g, ' ').match(
        /File: `?((?:frameworks|playbooks)\/[\w-]+\.md|uae\.md)/);
      assert.ok(page, b.split('\n')[0]);
      assert.ok(fs.existsSync(`${PACK}/${page[1]}`), page[1]);
    }
  });
}
