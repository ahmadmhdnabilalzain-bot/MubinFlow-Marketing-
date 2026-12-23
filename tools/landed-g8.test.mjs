// Proves unit G8 (account-manager: Gulf client craft, growth and money
// talk) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { npsScore } from '../skills/account-manager/scripts/nps-score.mjs';
import { ageInvoice } from
  '../skills/account-manager/scripts/invoice-aging.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACK = path.join(REPO, 'skills/account-manager');
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const G8 = 'library/g8/';
const TOPICS = [
  'gulf-meeting-protocol', 'names-and-titles', 'gifts-and-hospitality',
  'cross-cultural-teams', 'large-buyer-procurement', 'group-clients',
  'difficult-client', 'negotiation-moves', 'present-creative',
  'creative-brief-craft', 'vague-ask-hypothesis', 'numbers-storytelling',
  'executive-notes', 'remote-meetings', 'industry-fluency', 'renewal',
  'qbr', 'client-satisfaction', 'upsell-method', 'price-rise-talk',
  'learning-loop', 'crm-log', 'chase-payment', 'invoicing-queries',
  'clause-reading', 'ai-talk-tracks',
];
const EXAMPLES = ['g8-meeting-basma-family-group',
  'g8-renewal-price-rise-tharwa', 'g8-overdue-chase-rimal',
  'g8-qbr-daleel'];
const ALL = [...TOPICS, ...EXAMPLES, 'qbr-template'].map((n) => `${G8}${n}.md`);

test('1 every topic has a file at the bar: rule, trap, Choosing', () => {
  for (const n of TOPICS) {
    const t = read(`${G8}${n}.md`);
    assert.ok(/Verified: 2026-12-1[34]/.test(t), `${n} lacks Verified`);
    assert.ok(/^## Choosing/m.test(t), `${n} lacks a Choosing part`);
    assert.ok(/trap/i.test(t), `${n} names no trap`);
    assert.ok(/Why not|why not/.test(t), `${n} lacks why not the others`);
    assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
    assert.ok(/not legal advice|Not legal advice/.test(t), `${n} legal line`);
  }
});

test('1 sources S6300 to S6329 are listed and cited', () => {
  const src = read('sources.md');
  const body = TOPICS.map((n) => read(`${G8}${n}.md`)).join('\n');
  // S6323 (VAT bad-debt relief) is retired: no VAT is charged (4ru)
  for (let id = 6300; id <= 6329; id++) {
    if (id === 6323) continue;
    assert.ok(src.includes(`## S${id}\n`), `S${id} missing from sources.md`);
    assert.ok(body.includes(`[S${id}]`), `S${id} is never cited`);
  }
  assert.ok(!src.includes('## S6330'), 'unexpected source id');
});

test('2 what was run is said, and the claims match the scripts', () => {
  const ex = read(`${G8}g8-overdue-chase-rimal.md`);
  assert.ok(ex.includes('INV-114 AED 23100 43 days late: formal letter'));
  const a = ageInvoice({ ref: 'INV-114', amount: 23100,
    issued: '2026-10-01', due: '2026-10-31' }, '2026-12-13');
  assert.equal(a.late, 43);
  assert.equal(a.step, 'formal letter');
  const b = ageInvoice({ ref: 'INV-090', amount: 5000,
    issued: '2026-01-01', due: '2026-01-31' }, '2026-12-13');
  assert.equal(b.late, 316);
  assert.equal(b.step, 'counsel letter');
  const q = read(`${G8}g8-qbr-daleel.md`);
  assert.ok(q.includes('score=40'));
  assert.equal(npsScore([10, 9, 9, 8, 6]).score, 40);
  assert.equal(npsScore([10, 9, 8, 6, 3]).score, 0);
  assert.ok(read(`${G8}client-satisfaction.md`).includes('score of 0'));
});

test('3 a playbook per area with gate and worked examples', () => {
  for (const n of ['difficult-client', 'qbr', 'chase-payment',
    'learning-loop', 'present-creative']) {
    const t = read(`${G8}${n}.md`);
    assert.ok(t.includes('## Steps') || t.includes('## Method'), n);
    assert.ok(/^## Quality gate/m.test(t), `${n} lacks a quality gate`);
  }
  for (const n of EXAMPLES) {
    const t = read(`${G8}${n}.md`);
    assert.ok(/Rimal|Daleel|Tharwa|Basma/.test(t), `${n} has no fixture`);
  }
});

test('4 the scripts have two cases each, one an edge', () => {
  for (const s of ['nps-score', 'invoice-aging']) {
    const t = read(`scripts/${s}.test.mjs`);
    assert.ok((t.match(/^test\(/gm) ?? []).length >= 2, s);
    assert.ok(/edge/i.test(t), `${s} has no edge case`);
  }
});

test('5 at least 30 questions, a third expert, six selection', () => {
  const files = fs.readdirSync(path.join(REPO, 'evals/account-manager'))
    .filter((f) => /^g8-questions(-\d+)?\.md$/.test(f));
  assert.ok(files.length >= 2, 'questions must be split at 300 lines');
  let n = 0; let expert = 0; let selection = 0;
  for (const f of files) {
    const t = fs.readFileSync(
      path.join(REPO, 'evals/account-manager', f), 'utf8');
    assert.ok(t.split('\n').length <= 300, `${f} is over 300 lines`);
    for (const h of t.match(/^### QM\d+ \[\w+\]/gm) ?? []) {
      n++;
      if (h.includes('[expert]')) expert++;
      if (h.includes('[selection]')) selection++;
    }
  }
  assert.ok(n >= 30, `only ${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  assert.ok(selection >= 6, `${selection} selection`);
});

test('6 the index links every file and the Router has one item', () => {
  const idx = read('g8-index.md');
  for (const f of ALL) {
    assert.ok(idx.includes(`](${f})`), `g8-index.md does not link ${f}`);
  }
  const group = read(`${G8}index.md`);
  for (const f of ALL) {
    const base = path.basename(f);
    assert.ok(group.includes(`](${base})`), `library index lacks ${base}`);
  }
  const skill = read('SKILL.md');
  assert.ok(skill.split('\n').length <= 251, 'SKILL.md is over 250 lines');
  const router = skill.split('## Router')[1];
  assert.equal(router.split('](g8-index.md)').length - 1, 1);
  assert.equal(router.split('](library/g8/index.md)').length - 1, 1);
});

test('7 the craft map marks the topics held with their file', () => {
  const map = fs.readFileSync(path.join(REPO,
    'docs/assessment/craft-map/account-manager.md'), 'utf8');
  for (const t of ['Renewal and retention motion',
    'Quarterly business review', 'Negotiation craft',
    'Client procurement, vendor registration',
    'Gifts, hospitality and conflicts', 'Learning loop after each',
    'Industry fluency', 'AI use with clients']) {
    const at = map.indexOf(`- HELD: ${t}`);
    assert.ok(at >= 0, `${t} not marked held`);
    const entry = map.slice(at, map.indexOf('\n- ', at + 3));
    assert.ok(entry.includes('~library/g8/'), `${t} lacks its file`);
  }
});
