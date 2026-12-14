// Checks that unit L10 landed (LEDGER 4gt, 4gx): gulf-reader media
// reads, evidence and panel files, sourced, with script, evals and
// a router line.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { panelVerdict } from '../skills/gulf-reader/scripts/panel-verdict.mjs';

const D = 'skills/gulf-reader';
const L = `${D}/library/l10`;
const rd = (p) => fs.readFileSync(p, 'utf8');
const FILES = ['read-a-voice-over', 'read-hashtags-and-handles',
  'slang-table', 'translated-and-light-fixes', 'usage-check-recipes',
  'panel-and-split-verdicts', 'worked-reads'];

test('files exist, dated, sourced, with Choosing', () => {
  const sources = rd(`${D}/sources.md`);
  const index = rd(`${L}/index.md`);
  for (const f of FILES) {
    const t = rd(`${L}/${f}.md`);
    assert.match(t, /^Verified: 2026-12-14$/m, f);
    assert.ok(index.includes(`${f}.md`), `index links ${f}`);
    if (f !== 'worked-reads') assert.match(t, /^## Choosing$/m, f);
    for (const s of new Set(t.match(/\[S\d+\]/g) || [])) {
      const block = (sources.split(`## ${s.slice(1, -1)}\n`)[1] || '')
        .split('\n## ')[0];
      assert.match(block, /retrieved: 2026-12-\d\d/, `${f} ${s}`);
    }
  }
  for (let n = 9900; n <= 9908; n += 1) {
    assert.ok(sources.includes(`## S${n}\n`), `S${n}`);
  }
});

test('playbooks have a quality gate and the script is linked', () => {
  for (const f of ['read-a-voice-over', 'read-hashtags-and-handles',
    'panel-and-split-verdicts']) {
    assert.match(rd(`${L}/${f}.md`), /Quality gate/, f);
  }
  assert.match(rd(`${L}/panel-and-split-verdicts.md`), /panel-verdict/);
  assert.ok(fs.existsSync(`${D}/scripts/panel-verdict.test.mjs`));
  assert.equal(panelVerdict({ readers: { a: 'passed', b: 'passed',
    c: 'failed' } }).verdict, 'unsure');
});

test('router line, 250 lines, craft map', () => {
  const s = rd(`${D}/SKILL.md`);
  assert.ok(s.split('\n').length <= 250);
  assert.ok(s.includes('library/l10/index.md'));
  const map = rd('docs/assessment/craft-map/gulf-reader.md');
  assert.match(map, /library\/l10\/panel-and-split-verdicts\.md/);
});

test('at least 30 questions, a third expert, 8 selection', () => {
  let n = 0;
  let expert = 0;
  let sel = 0;
  for (const f of ['l10-questions.md', 'l10-questions-2.md']) {
    const text = rd(`evals/gulf-reader/${f}`);
    assert.ok(text.split('\n').length <= 300);
    for (const b of text.split(/^### Q\d+/m).slice(1)) {
      n += 1;
      assert.match(b, /Expected: /);
      assert.match(b, /File: /);
      if (b.includes('(expert)')) expert += 1;
      if (b.includes('Type: selection')) sel += 1;
    }
  }
  assert.ok(n >= 30, `${n}`);
  assert.ok(expert * 3 >= n, `${expert} of ${n}`);
  assert.ok(sel >= 8, `${sel}`);
});

test('UAE only, no compliance claim', () => {
  for (const f of FILES) {
    const t = rd(`${L}/${f}.md`);
    assert.doesNotMatch(t, /\b(certified|compliant|Egyptian dialect)\b/i);
  }
});
