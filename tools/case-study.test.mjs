// LEDGER 4nj: the case-study evidence rules fail on a page that
// breaks one, and on a proof record that is incomplete.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { checkCaseStudy } from './lib/case-study.mjs';
import { checkProofWall } from './lib/proof-wall.mjs';
import { main as caseMain } from './case-study.mjs';
import { main as wallMain } from './proof-wall.mjs';

const GOOD = fs.readFileSync(new URL(
  './fixtures/seo/case-study-good.md', import.meta.url), 'utf8');
const bad = (from, to) => checkCaseStudy(GOOD.replace(from, to));
const has = (p, s) => assert.ok(p.some((x) => x.includes(s)),
  `${s} in ${JSON.stringify(p)}`);
const template = fs.readFileSync(new URL('../skills/seo-specialist/'
  + 'library/d21/case-study-template.md', import.meta.url), 'utf8');

test('a complete consented page passes', () => {
  assert.deepEqual(checkCaseStudy(GOOD), []);
});

test('the template block itself is a page that fails only on the '
  + 'sample markers', () => {
  const block = /```\n([\s\S]*?)```/.exec(template)[1];
  assert.ok(checkCaseStudy(block).length > 0);
});

test('no consent, or figures not approved, fails', () => {
  has(bad('figures approved: yes', 'figures approved: no'), 'consent');
  has(bad('written, 2026-12-19', 'written'), 'consent');
});

test('a result row missing its source or range fails', () => {
  has(bad('| Search Console | 90 days each |', '|  | 90 days each |'),
    'results row 1');
  has(bad('| 90 days each |', '| the window |'), 'range has no length');
});

test('a bare percentage with no counts fails', () => {
  has(bad('| 120 | 310 |', '| 120 | 150% |'), 'percentage with no counts');
});

test('no other causes, no misses, no dated change fail', () => {
  has(bad(/## What else moved\n[\s\S]*?\n\n/.exec(GOOD)[0],
    '## What else moved\n- \n\n'), 'What else moved: empty');
  has(bad('Calls from the profile did not change.', ''),
    'What we did not achieve: empty');
  has(bad(/- 2026-06-10.*\n- 2026-07-02.*\n/.exec(GOOD)[0], '- tidy\n'),
    'no dated change');
});

test('a bad window, a missing review date or a promise fails', () => {
  has(bad('2026-06-01 to 2026-12-01', '2026-12-01 to 2026-06-01'),
    'ends before');
  has(bad('next review 2027-06-20', 'next review 2026-01-01'),
    'not later');
  has(bad('Calls from', 'A guaranteed rise. Calls from'), 'promise');
});

const rec = { kind: 'review', source: 'Business Profile', date: '2026-11-01',
  link: 'https://example.test/r', consent: 'written 2026-11-02',
  language: 'en', count: 38 };
const NOW = Date.parse('2026-12-20');

test('a complete proof record passes; an empty wall passes', () => {
  assert.deepEqual(checkProofWall([rec], NOW), []);
  assert.deepEqual(checkProofWall([], NOW), []);
});

test('an incomplete or stale proof record fails', () => {
  has(checkProofWall([{ ...rec, consent: '' }], NOW), 'no consent');
  has(checkProofWall([{ ...rec, link: 'http://x' }], NOW), 'not https');
  has(checkProofWall([{ ...rec, kind: 'badge' }], NOW), 'kind badge');
  has(checkProofWall([{ ...rec, count: 0 }], NOW), 'no count');
  has(checkProofWall([{ ...rec, date: '2030-01-01' }], NOW), 'future');
  has(checkProofWall([{ ...rec, date: '2020-01-01' }], NOW), '24 months');
  assert.deepEqual(checkProofWall([{ ...rec, date: '2020-01-01',
    rechecked: '2026-12-01' }], NOW), []);
});

test('the command lines exit 0, 1 and 2', () => {
  const log = console.log; const err = console.error;
  console.log = () => {}; console.error = () => {};
  try {
    const f = new URL('./fixtures/seo/case-study-good.md',
      import.meta.url).pathname;
    assert.equal(caseMain([f]), 0);
    assert.equal(caseMain([]), 2);
    assert.equal(wallMain([]), 2);
    const j = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'proof-')),
      'proof-bad.json');
    fs.writeFileSync(j, JSON.stringify([{ kind: 'review' }]));
    assert.equal(wallMain([j]), 1);
    fs.rmSync(j);
  } finally { console.log = log; console.error = err; }
});
