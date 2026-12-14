// Proves unit M4 (open-source tool depth) landed.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fitAll } from
  '../skills/managing-director/scripts/tool-fit.mjs';
import { restoreCheck } from
  '../skills/operations-manager/scripts/restore-check.mjs';

const REPO = path.resolve(import.meta.dirname, '..');
const L = 'library/m4/';
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const PACKS = {
  md: { dir: 'skills/managing-director', agent: 'managing-director',
    topics: ['licence-and-hosting', 'accounting-erp', 'crm-open-source',
      'e-signature-open-source', 'stack-choice'],
    ids: [...range(10300, 10317), 10320, 10321, 10322] },
  pm: { dir: 'skills/project-manager', agent: 'project-manager',
    topics: ['task-tools-open-source', 'time-tracking-kimai'],
    ids: range(10340, 10353) },
  om: { dir: 'skills/operations-manager', agent: 'operations-manager',
    topics: ['backup-restic-borg', 'status-uptime',
      'workflow-open-source'],
    ids: range(10360, 10377) },
};
const rd = (p, f) => fs.readFileSync(path.join(REPO, p.dir, f), 'utf8');

test('1 topic files carry the bar', () => {
  for (const p of Object.values(PACKS)) {
    for (const n of p.topics) {
      const t = rd(p, `${L}${n}.md`);
      assert.ok(t.includes('Verified: 2026-12-14'), `${n} Verified`);
      assert.ok(/^## Choosing/m.test(t), `${n} lacks Choosing`);
      assert.ok(/trap/i.test(t), `${n} names no trap`);
      assert.ok(/why not/i.test(t), `${n} lacks why-not`);
      assert.ok(/does not\s+fit/i.test(t), `${n} lacks does-not-fit`);
      assert.ok(/needs?\s+the\s+owner/i.test(t), `${n} lacks owner line`);
      assert.ok(t.trimEnd().split('\n').length <= 250, `${n} long`);
      assert.ok(t.split('\n').every((l) => l.length <= 80), `${n}`);
    }
  }
});

test('1 sources are listed with a read date and cited', () => {
  for (const p of Object.values(PACKS)) {
    const src = rd(p, 'sources.md');
    const body = [...p.topics, 'index']
      .map((n) => rd(p, `${L}${n}.md`)).join('\n');
    for (const id of p.ids) {
      const m = src.match(new RegExp(`## S${id}\\n([\\s\\S]*?)(?=\\n## |$)`));
      assert.ok(m, `S${id} missing in ${p.dir}`);
      assert.ok(m[1].includes('retrieved: 2026-12-14'), `S${id} date`);
      assert.ok(/url: https:\/\//.test(m[1]), `S${id} url`);
    }
    const cited = [...new Set(body.match(/S10\d{3}/g) ?? [])];
    for (const c of cited) {
      assert.ok(src.includes(`## ${c}\n`), `${c} cited, not listed`);
    }
  }
});

test('2 the examples match what the scripts print', () => {
  const ex = rd(PACKS.md, `${L}m4-example-licence.md`);
  const d = JSON.parse(ex.split('```json\n')[1].split('```')[0]);
  const v = Object.fromEntries(fitAll(d.tools, d.plan)
    .map((r) => [r.name, r.verdict]));
  assert.deepEqual(v, { Plane: 'check', OpenProject: 'ok', n8n: 'stop',
    Activepieces: 'ok', DocuSeal: 'stop', 'Uptime Kuma': 'ok' });
  const flat = ex.replace(/\s+/g, ' ');
  assert.ok(flat.includes('Plane check; OpenProject ok; n8n stop; '
    + 'Activepieces ok; DocuSeal stop; Uptime Kuma ok'));
  const ex2 = rd(PACKS.om, `${L}m4-example-backup-status.md`);
  const log = JSON.parse(ex2.split('```json\n')[1].split('```')[0]);
  const r = restoreCheck(log);
  assert.equal(r.ok, false);
  assert.deepEqual(r.findings,
    ['last passing restore test 103 days ago, limit 90']);
  assert.ok(ex2.includes('FIX: last passing restore test 103 days ago'));
});

test('3 a playbook per area with trigger, gate and worked example', () => {
  const need = [[PACKS.md, 'stack-choice'], [PACKS.pm,
    'task-tools-open-source'], [PACKS.om, 'workflow-open-source']];
  for (const [p, n] of need) {
    const t = rd(p, `${L}${n}.md`);
    assert.ok(/Trigger/.test(t) && /Quality gate/.test(t), n);
  }
  assert.ok(/Noor Digital/.test(rd(PACKS.md, `${L}m4-example-licence.md`)));
  assert.ok(/Al Wasl Creative/.test(
    rd(PACKS.pm, `${L}m4-example-tool-choice.md`)));
  assert.ok(/Sahar Studio/.test(
    rd(PACKS.om, `${L}m4-example-backup-status.md`)));
});

test('4 the script has two or more cases, one an edge', () => {
  const f = path.join(REPO,
    'skills/managing-director/scripts/tool-fit.test.mjs');
  const t = fs.readFileSync(f, 'utf8');
  assert.ok((t.match(/^test\(/gm) ?? []).length >= 2);
  assert.ok(/edge/i.test(t));
});

test('5 at least 30 questions, a third expert, eight selection', () => {
  let n = 0; let expert = 0; let sel = 0;
  for (const p of Object.values(PACKS)) {
    const f = path.join(REPO, 'evals', p.agent, 'm4-questions.md');
    const t = fs.readFileSync(f, 'utf8');
    assert.ok(t.trimEnd().split('\n').length <= 300);
    const heads = t.match(/^### QM4\d+ \[\w+\]/gm) ?? [];
    assert.ok(heads.length >= 10, `${p.agent}: ${heads.length}`);
    assert.ok((t.match(/^Key:/gm) ?? []).length >= heads.length);
    n += heads.length;
    expert += heads.filter((h) => h.includes('[expert]')).length;
    sel += heads.filter((h) => h.includes('[selection]')).length;
  }
  assert.ok(n >= 30, `${n} questions`);
  assert.ok(expert * 3 >= n, `${expert} expert of ${n}`);
  assert.ok(sel >= 8, `${sel} selection`);
});

test('6 index links every file; router line; SKILL under 250', () => {
  for (const p of Object.values(PACKS)) {
    const idx = rd(p, `${L}index.md`);
    for (const n of p.topics) assert.ok(idx.includes(`(${n}.md)`), n);
    const skill = rd(p, 'SKILL.md');
    assert.ok(skill.includes('(library/m4/index.md)'));
    assert.ok(skill.trimEnd().split("\n").length <= 250);
  }
});

test('7 UAE only: no foreign market, law or currency in the files', () => {
  const bad = new RegExp('\\b(United States|Saudi|KSA|Qatar|Kuwait|Egypt|'
    + 'India|GDPR|USD|GBP|EUR|FTC|Ofcom)\\b');
  for (const p of Object.values(PACKS)) {
    for (const n of [...p.topics, 'index']) {
      assert.ok(!bad.test(rd(p, `${L}${n}.md`)), `${p.dir} ${n}`);
    }
  }
});

test('8 the craft maps mark the topics as held with their files', () => {
  for (const p of Object.values(PACKS)) {
    const map = fs.readFileSync(path.join(REPO, 'docs/assessment/craft-map',
      `${p.agent}.md`), 'utf8');
    const filled = map.match(/Filled in M4[\s\S]*?m4\/[a-z-]+\.md/g) ?? [];
    assert.ok(filled.length >= 1, p.agent);
    assert.ok(filled.every((l) => l.includes(`${p.agent}/library/m4/`)));
  }
});
