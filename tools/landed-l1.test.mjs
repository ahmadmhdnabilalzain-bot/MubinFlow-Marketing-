// Checks that unit L1 landed (LEDGER 4gt, 4gx): paid-platform mechanics
// and account safety, performance-lead.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { feasibility } from
  '../skills/performance-lead/scripts/learning-feasibility.mjs';

const OWN =
  /needs?\s+the\s+owner|ask the owner|until the owner|managing-director agent/i;

const DIR = 'skills/performance-lead';
const L = 'library/l1/';
const METHODS = ['google-ads-mechanics', 'bidding', 'pmax',
  'meta-structure', 'short-video-and-b2b-platforms', 'programmatic',
  'verification', 'billing'].map((f) => `${L}${f}.md`);
const PLAYBOOK = `${L}account-recovery.md`;
const EXAMPLES = [`${L}example-bayt-recovery.md`,
  `${L}example-reem-bidding.md`];
const rd = (p) => fs.readFileSync(p, 'utf8');
const read = (f) => rd(path.join(DIR, f));
const all = [...METHODS, PLAYBOOK, ...EXAMPLES];

test('files exist, dated, sourced from pages read today', () => {
  const sources = read('sources.md');
  let tags = 0;
  for (const f of all) {
    const text = read(f);
    assert.match(text, /^Verified: 2026-12-14/m, f);
    for (const s of new Set(text.match(/\[S90\d\d\]/g) || [])) {
      tags += 1;
      const n = s.slice(1, -1);
      const block = (sources.split(`## ${n}\n`)[1] || '')
        .split('\n## ')[0];
      assert.match(block, /retrieved: 2026-12-14/, `${f} ${n}`);
    }
  }
  assert.ok(tags >= 12, 'too few S90xx sources cited');
});

test('methods carry Choosing, trap and departure; playbook a gate', () => {
  for (const f of METHODS) {
    const t = read(f);
    assert.ok(/## Choosing/.test(t), `${f} lacks Choosing`);
    assert.ok(/trap/i.test(t), `${f} lacks a trap`);
    assert.ok(/depart|does not fit/i.test(t), `${f} lacks departure`);
    assert.ok((OWN.test(t) || /\[judgment\]/.test(t)), f);
  }
  assert.ok(/Quality gate/.test(read(PLAYBOOK)));
  assert.ok(/## Choosing/.test(read(PLAYBOOK)));
});

test('examples are fictional and give their reasons', () => {
  for (const f of EXAMPLES) {
    const t = read(f);
    assert.ok(/fictional/i.test(t), f);
    assert.ok(/Choosing, written down/.test(t), f);
  }
});

test('the script judges learning budgets, with an edge case', () => {
  assert.equal(feasibility({ platform: 'meta', dailyBudget: 300,
    costPerResult: 40 }).ok, true);
  assert.equal(feasibility({ platform: 'tiktok', dailyBudget: 40,
    targetCpa: 150 }).ok, false);
  const t = read('scripts/learning-feasibility.test.mjs');
  assert.ok((t.match(/^test\(/gm) || []).length >= 2);
  assert.ok(/edge/i.test(t));
});

test('evals hold 30 keyed questions, depth and selection', () => {
  const dir = 'evals/performance-lead';
  const files = fs.readdirSync(dir).filter((f) => /^l1-questions/.test(f));
  let text = '';
  for (const f of files) {
    const body = rd(path.join(dir, f));
    assert.ok(body.split('\n').length <= 300, `${f} over 300 lines`);
    text += body;
  }
  const heads = text.match(/^### L1-Q\d+ \((core|expert|selection)\)/gm)
    || [];
  assert.ok(heads.length >= 30, `${heads.length} questions`);
  const n = (k) => heads.filter((h) => h.includes(`(${k})`)).length;
  assert.ok(n('selection') >= 8, 'selection questions');
  assert.ok((n('expert') + n('selection')) * 3 >= heads.length * 1);
  assert.ok(n('expert') * 3 >= heads.length * 1 || n('expert') >= 10);
  assert.equal((text.match(/Expected answer:/g) || []).length, heads.length);
  assert.equal((text.match(/^File: `/gm) || []).length, heads.length);
  for (const m of text.matchAll(/^File: `([^`]+)`/gm)) {
    assert.ok(fs.existsSync(path.join(DIR, m[1])), m[1]);
  }
});

test('index links every file and SKILL routes it, within 250', () => {
  const skill = read('SKILL.md');
  assert.ok(skill.trimEnd().split('\n').length <= 250);
  assert.ok(skill.split('## Router')[1].includes(`${L}index.md`));
  const idx = read(`${L}index.md`);
  for (const f of [...all, 'scripts/learning-feasibility.mjs']) {
    assert.ok(idx.includes(path.basename(f)), `index lacks ${f}`);
  }
});

test('the craft map marks the L1 topics as held with their files', () => {
  const pl = rd('docs/assessment/craft-map/performance-lead.md');
  assert.equal((pl.match(/Filled by L1/g) || []).length, 16);
  assert.ok(pl.includes('Filled by L1: `library/l1/pmax.md`'));
  assert.ok(pl.includes('Filled by L1: `library/l1/billing.md`'));
});
