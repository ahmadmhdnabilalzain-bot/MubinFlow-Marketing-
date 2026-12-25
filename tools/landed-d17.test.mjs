// Proves unit D17 (depth, fourth wave) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const REPO = path.resolve(import.meta.dirname, '..');
const PACKS = ['managing-director', 'project-manager',
  'operations-manager'];
const rd = (f) => fs.readFileSync(path.join(REPO, f), 'utf8');

test('1 each pack has a depth score table', () => {
  for (const p of PACKS) {
    const t = rd(`docs/assessment/depth/${p}.md`);
    assert.ok(/^\| File \| Before \| Now \|/m.test(t), p);
    assert.ok(t.split('\n').length > 40, `${p} short`);
  }
});

test('2 evals: three per file, expert and selection tags', () => {
  for (const p of PACKS) {
    const t = rd(`evals/${p}/d17-questions.md`);
    const qs = t.split('### ').slice(1);
    assert.ok(qs.length >= 23, `${p} has ${qs.length}`);
    const exp = qs.filter((q) => /^QD17-\w+ \[expert\]/.test(q)).length;
    const sel = qs.filter((q) => /^QD17-\w+ \[selection\]/.test(q));
    assert.ok(exp * 2 >= qs.length, `${p} expert share`);
    assert.ok(sel.length * 3 >= qs.length, `${p} selection share`);
    for (const q of qs) assert.ok(/Key:/.test(q) && /File:/.test(q));
  }
});

test('3 every eval File line names a file that exists', () => {
  for (const p of PACKS) {
    const t = rd(`evals/${p}/d17-questions.md`).replace(/\n(?! *\n|###)/g,
      ' ');
    const named = [...t.matchAll(/File: ([\w/.-]+\.md)/g)];
    assert.ok(named.length > 0, `${p}: no File line`);
    for (const m of named) {
      assert.ok(fs.existsSync(path.join(REPO, 'skills', p, m[1])), m[1]);
    }
  }
});

test('4 evaluated files carry a Choosing section', () => {
  for (const p of PACKS) {
    const t = rd(`evals/${p}/d17-questions.md`).replace(/\n(?! *\n|###)/g,
      ' ');
    const named = [...t.matchAll(/File: ([\w/.-]+\.md)/g)];
    assert.ok(named.length > 0, `${p}: no File line`);
    for (const m of named) {
      const f = rd(`skills/${p}/${m[1]}`);
      assert.ok(/^## Choosing/m.test(f), `${p}/${m[1]}`);
      assert.ok(f.split('\n').length <= 300, `${m[1]} long`);
    }
  }
});

test('5 new sources have a retrieved date', () => {
  const ids = { 'managing-director': ['S13600', 'S13601', 'S13611'],
    'project-manager': ['S13610', 'S13630'],
    'operations-manager': ['S13620', 'S13621', 'S13640'] };
  for (const [p, list] of Object.entries(ids)) {
    const t = rd(`skills/${p}/sources.md`);
    for (const id of list) {
      const i = t.indexOf(`## ${id}\n`);
      assert.ok(i >= 0, id);
      assert.ok(/retrieved: 2026-12-14/.test(t.slice(i, i + 500)), id);
    }
  }
});
