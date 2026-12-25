// Proves unit G12 (agency finance, security, AI operations) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { cash13 } from '../skills/managing-director/scripts/cash-13-week.mjs';
import { restoreCheck } from
  '../skills/operations-manager/scripts/restore-check.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const PACKS = {
  md: {
    dir: 'skills/managing-director', agent: 'managing-director',
    topics: ['cash-model', 'uae-agency-tax', 'banking-and-credit',
      'valuation-and-exit', 'continuity-and-security',
      'client-due-diligence', 'client-profitability'],
    examples: ['g12-example-cash'], ids: [6700, 6701, 6702, 6703, 6712,
      6713, 6714],
  },
  om: {
    dir: 'skills/operations-manager', agent: 'operations-manager',
    topics: ['security-controls', 'secrets-and-devices',
      'restore-and-recovery-drill', 'vendor-risk-register',
      'prompt-and-eval-ops', 'ai-run-observability',
      'workflow-n8n-settings', 'month-end-close',
      'procure-to-pay'],
    examples: ['g12-example-restore'],
    // S6702 (payment of wages) left with the staff guide: no staff
    ids: [6703, 6704, 6705, 6706, 6707, 6708, 6709, 6710, 6711, 6714],
  },
};
const rd = (p, f) => fs.readFileSync(path.join(REPO, p.dir, f), 'utf8');
const G = 'library/g12/';

test('1 every topic file has the bar: rule, trap, Choosing, why not', () => {
  for (const p of Object.values(PACKS)) {
    for (const n of p.topics) {
      const t = rd(p, `${G}${n}.md`);
      assert.ok(t.includes('Verified: 2026-12-14'), `${n} lacks Verified`);
      assert.ok(/^## Choosing/m.test(t), `${n} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${n} names no trap`);
      assert.ok(/Why not/i.test(t), `${n} lacks why-not`);
      assert.ok(/not (legal|tax)/i.test(t), `${n} lacks the legal line`);
      assert.ok(t.split('\n').length < 300, `${n} is over 300 lines`);
    }
  }
});

test('1 sources are listed with a read date and cited', () => {
  for (const p of Object.values(PACKS)) {
    const src = rd(p, 'sources.md');
    const body = p.topics.map((n) => rd(p, `${G}${n}.md`)).join('\n');
    for (const id of p.ids) {
      assert.ok(src.includes(`## S${id}\n`), `S${id} missing in ${p.dir}`);
      assert.ok(body.includes(`[S${id}]`), `S${id} never cited`);
    }
    assert.ok(!src.includes('## S6715'), 'unexpected source id');
  }
});

test('2 what was run is said and matches the scripts', () => {
  const ex = rd(PACKS.md, `${G}g12-example-cash.md`);
  const plan = JSON.parse(ex.split('```json\n')[1].split('```')[0]);
  const r = cash13(plan);
  assert.equal(r.breachWeek, 5);
  assert.equal(r.min, -40);
  assert.equal(r.minWeek, 13);
  assert.equal(r.gap, 90);
  assert.ok(ex.includes('FLOOR BREACH week 5: lowest -40 in week 13, gap'));
  const ex2 = rd(PACKS.om, `${G}g12-example-restore.md`);
  const log = JSON.parse(ex2.split('```json\n')[1].split('```')[0]);
  assert.equal(restoreCheck(log).ok, true);
  const later = restoreCheck({ ...log, now: '2027-02-20T08:00:00Z',
    backups: [{ at: '2027-02-20T02:00:00Z', ok: true }] });
  assert.match(later.findings[0], /91 days ago, limit 90/);
  const drill = rd(PACKS.om, `${G}restore-and-recovery-drill.md`);
  assert.ok(drill.includes('restic 0.16.4'));
  assert.ok(drill.includes('no errors were'));
});

test('3 a playbook per area with gate and worked examples', () => {
  for (const n of ['restore-and-recovery-drill', 'month-end-close']) {
    const t = rd(PACKS.om, `${G}${n}.md`);
    assert.ok(t.includes('Trigger') && /## (Steps|Quality gate)/.test(t), n);
    assert.ok(t.includes('## Quality gate'), `${n} lacks a quality gate`);
  }
  for (const n of ['cash-model', 'client-due-diligence']) {
    assert.ok(rd(PACKS.md, `${G}${n}.md`).includes('## Quality gate'), n);
  }
  assert.ok(/Bayt Studio/.test(rd(PACKS.md, `${G}g12-example-cash.md`)));
  assert.ok(/Najma Studio/.test(rd(PACKS.om, `${G}g12-example-restore.md`)));
});

test('4 the scripts have two cases each, one an edge', () => {
  for (const f of ['skills/managing-director/scripts/cash-13-week.test.mjs',
    'skills/operations-manager/scripts/restore-check.test.mjs']) {
    const t = fs.readFileSync(path.join(REPO, f), 'utf8');
    assert.ok((t.match(/^test\(/gm) ?? []).length >= 2, f);
    assert.ok(/edge/i.test(t), `${f} has no edge case`);
  }
});

test('5 at least 30 questions per pack, a third expert, six selection', () => {
  for (const p of Object.values(PACKS)) {
    const dir = path.join(REPO, 'evals', p.agent);
    const files = fs.readdirSync(dir).filter((f) =>
      /^g12-questions(-\d+)?\.md$/.test(f));
    assert.ok(files.length >= 1);
    let n = 0; let expert = 0; let sel = 0;
    for (const f of files) {
      const t = fs.readFileSync(path.join(dir, f), 'utf8');
      assert.ok(t.split('\n').length <= 300, `${f} over 300 lines`);
      for (const h of t.match(/^### QG\d+ \[\w+\]/gm) ?? []) {
        n++;
        if (h.includes('[expert]')) expert++;
        if (h.includes('[selection]')) sel++;
      }
    }
    assert.ok(n >= 30, `${p.agent}: only ${n} questions`);
    assert.ok(expert * 3 >= n, `${p.agent}: ${expert} expert of ${n}`);
    assert.ok(sel >= 6, `${p.agent}: ${sel} selection`);
  }
});

test('6 the index links every file and the Router has one item', () => {
  for (const p of Object.values(PACKS)) {
    const all = [...p.topics, ...p.examples];
    const idx = rd(p, 'g12-index.md');
    const group = rd(p, `${G}index.md`);
    for (const n of all) {
      assert.ok(idx.includes(`](${G}${n}.md)`), `index lacks ${n}`);
      assert.ok(group.includes(`](${n}.md)`), `library index lacks ${n}`);
    }
    const skill = rd(p, 'SKILL.md');
    assert.ok(skill.split('\n').length <= 251, 'SKILL.md over 250 lines');
    const router = skill.split('## Router')[1];
    assert.equal(router.split('](g12-index.md)').length - 1, 1);
    assert.equal(router.split('](library/g12/index.md)').length - 1, 1);
  }
});

test('7 the craft maps mark the topics held with their file', () => {
  // cut (5di): 'UAE HR administration', we hire nobody
  const want = {
    'managing-director': ['Cash-flow forecasting', 'Client profitability',
      'Valuation and exit', 'UAE corporate tax', 'Funding, banking',
      'Insurance (professional', 'Conflicts of interest',
      'Cybersecurity and information', 'Legal-entity and sanctions'],
    'operations-manager': ['Prompt, model and evaluation', 'Agent observ',
      'Workflow automation', 'Data backup, restore', 'Password, secrets',
      'Third-party and sub-processor', 'Month-end close',
      'Accounts payable and receivable'],
  };
  for (const [a, topics] of Object.entries(want)) {
    const map = fs.readFileSync(path.join(REPO,
      `docs/assessment/craft-map/${a}.md`), 'utf8');
    for (const t of topics) {
      const at = map.indexOf(`\n- HELD: ${t}`);
      assert.ok(at >= 0, `${a}: ${t} not held`);
      const entry = map.slice(at, map.indexOf('\n- ', at + 3));
      assert.ok(entry.includes(`${a}/library/g12/`), `${a}: ${t} no file`);
    }
  }
});
