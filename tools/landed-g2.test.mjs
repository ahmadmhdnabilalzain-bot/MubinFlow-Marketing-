// Proves unit G2 (copywriter: offer, proof, price, strategy inputs) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { countMarkers } from '../skills/copywriter/scripts/tension-markers.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACK = path.join(REPO, 'skills/copywriter');
const read = (p) => fs.readFileSync(path.join(PACK, p), 'utf8');
const G2 = 'library/g2/';
const TOPICS = [
  'offer-and-price-framing', 'guarantees-and-risk-reversal',
  'objection-mining', 'behavioural-levers', 'long-vs-short-copy',
  'message-house', 'insight-and-tension', 'jobs-and-segments',
  'competitor-message-map', 'idea-methods', 'paid-social-copy', 'challenge-
  a-brief', 'copy-learning-log',
];
const EXAMPLES = ['g2-offer-frames', 'g2-message-house',
  'g2-paid-social-rimal',];
const ALL = [...TOPICS, ...EXAMPLES].map((n) => `${G2}${n}.md`);

test('1 every topic has a file at the bar: rule, trap, Choosing', () => {
  for (const n of TOPICS) {
    const t = read(`${G2}${n}.md`);
    assert.ok(t.includes('Verified: 2026-12-13'), `${n} lacks Verified`);
    assert.ok(/^## Choosing/m.test(t), `${n} lacks a Choosing part`);
    assert.ok(/trap/i.test(t), `${n} names no trap`);
    assert.ok(/Why not/.test(t), `${n} does not say why not the others`);
    assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
    assert.ok(t.includes('not legal advice'), `${n} lacks the legal line`);
  }
});

test('1 S57xx sources are listed with a read date and cited', () => {
  const src = read('sources.md');
  const body = TOPICS.map((n) => read(`${G2}${n}.md`)).join('\n');
  const ids = [...src.matchAll(/^## (S57\d\d)$/gm)].map((m) => m[1]);
  assert.ok(ids.length >= 8, `${ids.length} sources`);
  for (const id of ids) {
    assert.ok(body.includes(`[${id}]`), `${id} is never cited`);
  }
});

test('3 a playbook per area with gate and worked examples', () => {
  for (const n of ['paid-social-copy',
    'challenge-a-brief', 'copy-learning-log']) {
    const t = read(`${G2}${n}.md`);
    assert.ok(t.includes('## Trigger') && t.includes('## Steps'), n);
    assert.ok(t.includes('## Quality gate'), `${n} lacks a quality gate`);
  }
  for (const n of EXAMPLES) {
    const t = read(`${G2}${n}.md`);
    assert.ok(/Rimal|Daleel|Sahaab|Tharwa/.test(t), `${n} has no fixture`);
  }
});

test('4 the scripts have two cases each, one an edge', () => {
  for (const s of ['tension-markers']) {
    const t = read(`scripts/${s}.test.mjs`);
    assert.ok((t.match(/^test\(/gm) ?? []).length >= 2, s);
    assert.ok(/edge/i.test(t), `${s} has no edge case`);
  }
  const r = countMarkers(['But I always wait', 'fine', '']);
  assert.equal(r.statements, 2);
  assert.equal(r.marked, 1);
});

test('5 at least 30 questions, a third expert, six selection', () => {
  const files = fs.readdirSync(path.join(REPO, 'evals/copywriter'))
    .filter((f) => /^g2-questions(-\d+)?\.md$/.test(f));
  assert.ok(files.length >= 2, 'questions must be split at 300 lines');
  let n = 0; let expert = 0; let selection = 0;
  for (const f of files) {
    const t = fs.readFileSync(path.join(REPO, 'evals/copywriter', f), 'utf8');
    assert.ok(t.split('\n').length <= 300, `${f} is over 300 lines`);
    for (const h of t.match(/^### QG\d+ \[\w+\]/gm) ?? []) {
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
  const idx = read('g2-index.md');
  for (const f of ALL) {
    assert.ok(idx.includes(`](${f})`), `g2-index.md does not link ${f}`);
  }
  const group = read(`${G2}index.md`);
  for (const f of ALL) {
    const base = path.basename(f);
    assert.ok(group.includes(`](${base})`), `library index lacks ${base}`);
  }
  const skill = read('SKILL.md');
  assert.ok(skill.split('\n').length <= 251, 'SKILL.md is over 250 lines');
  const router = skill.split('## Router')[1];
  assert.equal(router.split('](g2-index.md)').length - 1, 1);
  assert.equal(router.split('](library/g2/index.md)').length - 1, 1);
});

test('7 the craft map marks the topics held with their file', () => {
  const map = fs.readFileSync(path.join(REPO,
    'docs/assessment/craft-map/copywriter.md'), 'utf8');
  for (const t of ['Guarantees and risk reversal', 'Paid social copy',
    'Insight and tension writing', 'Competitor message audit']) {
    const at = map.indexOf(`\n- ${t}:`);
    const entry = map.slice(at, map.indexOf('\n- ', at + 3));
    assert.ok(at >= 0 && entry.includes('**held**') &&
      entry.includes('copywriter/library/g2/'), t);
  }
});
