// The two rule files every website and content call still carries
// (org/model-door.json) hold no phrase an owner order replaced. The
// guard stood in the old pool's tests and outlives them.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';

const FILES = ['docs/standards/seo-geo-bans.md',
  'docs/standards/seo-geo-answer-blocks.md'];
const STALE = [
  ['UAE Arabic as the register', /\bUAE Arabic\b/, 'in UAE Arabic'],
  ['person releases the site', /Only a person releases/,
    'Only a person releases it'],
  ['watermarked preview', /is a watermarked preview/,
    'it is a watermarked preview'],
];
const read = (f) => fs.readFileSync(f, 'utf8');
const hits = (re, texts) => texts.filter(([, t]) => re.test(t))
  .map(([f]) => f);

test('the files are the ones the door sends', () => {
  const door = read('org/model-door.json');
  for (const f of FILES) assert.ok(door.includes(`"${f}"`), f);
});

test('no replaced phrase stands in them', () => {
  const texts = FILES.map((f) => [f, read(f)]);
  for (const [name, re] of STALE) {
    assert.deepEqual(hits(re, texts), [], name);
  }
});

test('planted: each replaced phrase is caught', () => {
  for (const [name, re, line] of STALE) {
    assert.deepEqual(hits(re, [['a.md', line]]), ['a.md'], name);
  }
});
