// Unit M14 (conversion, strategy, performance craft): the exams keep
// their floor.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { nonEmpty } from './lib/non-empty.mjs';

const PACKS = ['cro-specialist', 'marketing-strategist',
  'performance-lead'];
const rd = (p) => fs.readFileSync(p, 'utf8');

for (const pack of PACKS) {
  const dir = `skills/${pack}`;
  test(`${pack}: evals hold 30 keyed questions, depth and selection`, () => {
    const f = `evals/${pack}/m14-questions.md`;
    const text = rd(f);
    assert.ok(text.trimEnd().split('\n').length <= 300);
    const heads = text.match(/^### M14-Q\d+ \((core|expert|selection)\)/gm)
      || [];
    assert.ok(heads.length >= 30, `${heads.length} questions`);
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
