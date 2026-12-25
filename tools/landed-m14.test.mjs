// Unit M14 (conversion, strategy, performance craft): the exams keep
// their floor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { nonEmpty } from './lib/non-empty.mjs';

// cro-specialist has one job; its floor is what its 21 pages hold.
const FLOORS = { 'cro-specialist': 40, 'marketing-strategist': 30,
  'performance-lead': 30 };
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const [pack, floor] of Object.entries(FLOORS)) {
  const dir = `skills/${pack}`;
  test(`${pack}: ${floor} keyed questions, depth and selection`, () => {
    const f = `evals/${pack}/m14-questions.md`;
    const text = rd(f);
    assert.ok(text.trimEnd().split('\n').length <= 300);
    const heads = text.match(/^### M14-Q\d+ \((core|expert|selection)\)/gm)
      || [];
    assert.ok(heads.length >= floor, `${heads.length} questions`);
    const n = (k) => heads.filter((h) => h.includes(`(${k})`)).length;
    assert.ok(n('selection') >= 6, 'selection questions');
    assert.ok(n('expert') * 3 >= heads.length - 1, 'expert depth');
    assert.equal((text.match(/Expected answer:/g) || []).length,
      heads.length);
    for (const m of nonEmpty(text.matchAll(/^File: `([^`]+)`/gm))) {
      assert.ok(fs.existsSync(path.join(dir, m[1])), m[1]);
    }
  });
}

// Conversion exams kept after the five services: each old file keeps the
// questions whose key still stands, word for word; the count is its floor.
const CRO = 'skills/cro-specialist';
const KEPT = {
  'd16-questions': 2,
  'd38-questions-2': 13,
  'd38-questions': 10,
  'd62-questions-2': 1,
  'd62-questions': 2,
  'questions-bar': 7,
};

for (const [name, floor] of Object.entries(KEPT)) {
  test(`${name}: ${floor} questions, each naming a page`, () => {
    const text = fs.readFileSync(`evals/cro-specialist/${name}.md`, 'utf8');
    const blocks = text.split(/^### /m).slice(1);
    assert.ok(blocks.length >= floor, `${blocks.length} questions`);
    for (const b of blocks) {
      const page = b.replace(/\s+/g, ' ').match(
        /File: `?((?:frameworks|playbooks)\/[\w-]+\.md|uae\.md)/);
      assert.ok(page, b.split('\n')[0]);
      assert.ok(fs.existsSync(`${CRO}/${page[1]}`), page[1]);
    }
  });
}
