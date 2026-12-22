// W-AD-SCRIPTS (4vc): the writer's template and the reviewer's checklist
// carry the same check list, and it names every rule the checker has.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { BAD, BAD_SHAPES } from './lib/ad-script-fixtures.mjs';

const WRITER = 'skills/copywriter/frameworks/ad-script-fields.md';
const REVIEWER = 'skills/creative-director/checklists/script-review.md';
const block = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url),
  'utf8').split('<!-- script-rules:start -->')[1]
  ?.split('<!-- script-rules:end -->')[0].trim();

test('the writer and the reviewer read the same list', () => {
  assert.ok(block(WRITER), 'writer list missing');
  assert.equal(block(WRITER), block(REVIEWER));
});

test('the list names every rule the checker flags', () => {
  const base = [...new Set(BAD.map(([r]) => r))];
  for (const r of base) assert.ok(block(WRITER).includes(`**${r}**`), r);
  const shaped = [...new Set(BAD_SHAPES.map(([r]) => r))]
    .filter((r) => r !== 'missing-field');
  for (const r of shaped) assert.ok(block(WRITER).includes(`\`${r}\``), r);
});

test('the checker rules and the planted scripts agree', () => {
  assert.equal(new Set(BAD.map(([r]) => r)).size, 6);
  assert.equal(new Set(BAD_SHAPES.map(([r]) => r)).size, 11);
});

test('the craft files carry a source line for the owner guide', () => {
  for (const f of ['skills/copywriter/frameworks/ad-script-craft.md',
    'skills/marketing-analyst/frameworks/creative-test-reading.md']) {
    assert.match(fs.readFileSync(new URL(`../${f}`, import.meta.url),
      'utf8'), /owner-supplied guide, 2026-12-21/, f);
  }
});

test('the hook bank has 50 or more starters in four groups', () => {
  const t = fs.readFileSync(new URL(
    '../skills/copywriter/frameworks/hook-starter-bank.md',
    import.meta.url), 'utf8');
  const n = t.split('\n').filter((l) => /^\d+\. "|^\d+\. \(No words/
    .test(l)).length;
  assert.ok(n >= 50, `${n} starters`);
  for (const h of ['Cold reach', 'Trust', 'Proof', 'Sell']) {
    assert.match(t, new RegExp(`^## ${h}`, 'm'));
  }
});
