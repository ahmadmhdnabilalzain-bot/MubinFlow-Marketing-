// The template beat check's plumbing (LEDGER 4oa): the answer is read
// strictly, a fall is any criterion below the rival's, scores are filed
// in our order not the judge's, and every pair names real things. The
// judging itself runs live (lab/w-gap-templates/pairs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CRITERIA, beatCompare, beatParse, beatTask, beatVerdict,
  fileVerdict } from './lib/templates-beat.mjs';
import { parseArgs } from './templates-beat.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const side = (n, reason = 'ok') => ({ ...Object.fromEntries(
  CRITERIA.map((c) => [c, n])), reason });
const answer = (a, b) => ({ A: a, B: b, verdict: 'A is better' });

test('4oa: the question names every criterion and both files', () => {
  const t = beatTask({ A: ['A-1.png'], B: ['B-1.png'] });
  for (const c of CRITERIA) assert.match(t, new RegExp(`"${c}"`));
  assert.match(t, /A-1\.png/);
});

test('4oa: a missing or out-of-range score is refused', () => {
  const ok = JSON.stringify(answer(side(7), side(6)));
  assert.equal(beatParse(`text ${ok}`).A.layout, 7);
  const bad = answer(side(7), side(6)); bad.A.type = 11;
  assert.throws(() => beatParse(JSON.stringify(bad)), /A.type/);
  delete bad.A.type;
  assert.throws(() => beatParse(JSON.stringify(bad)), /A.type/);
  assert.throws(() => beatParse('no json'), /no JSON/);
});

test('4oa: one criterion below the rival is a fall, a tie is not', () => {
  assert.equal(beatCompare(side(7), side(7)).outcome, 'win');
  const lower = { ...side(8), type: 6 };
  const r = beatCompare(lower, side(7));
  assert.equal(r.outcome, 'lose');
  assert.deepEqual(r.falls.map((f) => f.criterion), ['type']);
});

test('4oa: scores are filed in our order, whichever letter we had', () => {
  const ans = answer(side(4), side(8));
  const first = beatVerdict({ pair: { template: 't', rival: { slug: 's' } },
    round: 1, order: ['rival', 'ours'], answer: ans, model: 'm',
    costUsd: 0.1, now: () => 'x' });
  assert.equal(first.ours.layout, 8);
  assert.equal(first.outcome, 'win');
  const second = beatVerdict({ pair: { template: 't', rival: { slug: 's' } },
    round: 1, order: ['ours', 'rival'], answer: ans, model: 'm',
    costUsd: 0.1, now: () => 'x' });
  assert.equal(second.outcome, 'lose');
});

test('4oa: a verdict of the same pair and round replaces the old', () => {
  const v = (o) => ({ template: 't', round: 1, outcome: o,
    rival: { slug: 's' } });
  const rec = { verdicts: [v('lose')] };
  fileVerdict(rec, v('win'));
  assert.equal(rec.verdicts.length, 1);
  assert.equal(rec.verdicts[0].outcome, 'win');
});

test('4oa: the arguments are read, an unknown one refused', () => {
  assert.deepEqual(parseArgs(['--template', 'x']),
    { template: 'x', round: 1 });
  assert.throws(() => parseArgs(['--nope']), /unknown argument/);
});

test('4oa: every pair names a template that exists and a capture', () => {
  const cfg = JSON.parse(fs.readFileSync(path.join(ROOT,
    'org/template-pairs.json'), 'utf8'));
  const src = fs.readFileSync(path.join(ROOT,
    'packages/page-templates/src/templates.ts'), 'utf8');
  const lists = fs.readFileSync(path.join(ROOT,
    'lab/w-hx-b/shots.sha256'), 'utf8');
  assert.ok(cfg.pairs.length > 0, 'no pair is listed');
  for (const p of cfg.pairs) {
    assert.ok(src.includes(`"${p.template}"`)
      || src.includes(`"${p.template.replace('section-', '')}"`),
    `${p.template} is not a template`);
    for (const n of ['desktop-first.png', 'phone-first.png']) {
      assert.ok(lists.includes(`shots/${p.rival.slug}/${n}`),
        `${p.rival.slug}/${n} is not held`);
    }
  }
});
