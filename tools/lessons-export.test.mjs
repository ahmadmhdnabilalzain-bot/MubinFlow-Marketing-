import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { candidates, insideRepo } from './lessons-export.mjs';

const base = { id: 'a', client: 'c-1', scope: 'agency',
  roles: ['copywriter'], artifacts: [], trigger: 'return', ground: 'rule',
  rule: 'Do state the price with its currency.', evidence: 'e-secret',
  status: 'approved', hits: 0, repeats: 0, held: 0, reach: 2 };

test('only approved agency lessons with a repeat or three hits', () => {
  const got = candidates([
    { ...base, repeats: 1 },
    { ...base, id: 'b', hits: 3, roles: ['seo-specialist'] },
    { ...base, id: 'c', hits: 2 },
    { ...base, id: 'g', repeats: 4, reach: 1 },
    { ...base, id: 'd', scope: 'client', repeats: 5 },
    { ...base, id: 'e', status: 'proposed', repeats: 5 },
    { ...base, id: 'f', status: 'retired', repeats: 5 },
  ]);
  assert.deepEqual(got.map((c) => c.pack),
    ['skills/copywriter/', 'skills/seo-specialist/']);
});

test('client scope and client ids never appear', () => {
  const got = candidates({ items: [{ ...base, repeats: 2 },
    { ...base, id: 'x', scope: 'client', client: 'c-2', repeats: 9 }] });
  const text = JSON.stringify(got);
  assert.equal(got.length, 1);
  assert.ok(!text.includes('c-1') && !text.includes('c-2'));
  assert.ok(!text.includes('evidence') && !text.includes('e-secret'));
  assert.equal(got[0].note, 'to be rewritten by the lead');
});

test('the default output is outside the repository', () => {
  const root = path.resolve(import.meta.dirname, '..');
  assert.equal(insideRepo(path.join(root, 'x.json'), root), true);
  assert.equal(insideRepo(path.join(os.tmpdir(), 'x.json'), root), false);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lx-'));
  const inp = path.join(dir, 'in.json');
  fs.writeFileSync(inp, JSON.stringify([{ ...base, repeats: 1 }]));
  const bad = spawnSync('node', ['tools/lessons-export.mjs', inp, '--out',
    path.join(root, 'out.json')], { cwd: root });
  assert.equal(bad.status, 1);
  const out = path.join(dir, 'out.json');
  const ok = spawnSync('node', ['tools/lessons-export.mjs', inp, '--out',
    out], { cwd: root });
  assert.equal(ok.status, 0);
  assert.equal(JSON.parse(fs.readFileSync(out, 'utf8')).candidates.length, 1);
});

// LEDGER 4lb: a lesson that came from a rejected concept goes through
// the one loop (4dt): it is a candidate for the creative director's
// pack only when approved, agency-wide and met by two clients; one
// client's lesson never leaves that client. The filing itself is
// proved in packages/marketing/tests/.../lesson-concept.test.ts.
const concept = { ...base, id: 'k', roles: ['creative-director'],
  artifacts: ['website-concept'], ground: 'brief', trigger: 'return',
  repeats: 2 };

test('4lb: a rejected-concept lesson is a pack candidate only when '
  + 'approved, agency-wide and shared by two clients', () => {
  const got = candidates([concept,
    { ...concept, id: 'p', status: 'proposed' },
    { ...concept, id: 'c', scope: 'client', client: 'c-9' },
    { ...concept, id: 'r', reach: 1 }]);
  assert.deepEqual(got.map((c) => c.pack), ['skills/creative-director/']);
  assert.deepEqual(got[0].artifacts, ['website-concept']);
  assert.ok(!JSON.stringify(got).includes('c-9'));
});

test('4lb: the concept lessons use the existing store, no second loop',
  async () => {
    const { marketingConceptLessons } = await import('../packages/'
      + 'marketing/src/marketing/services/lesson-concept.ts');
    // a store that records what it is given: the one door a lesson takes
    const filed = [];
    const store = { open: () => null, replace: () => assert.fail('new'),
      put: (l) => { filed.push(l); return { ok: true, lesson: l }; } };
    const made = marketingConceptLessons(store, 'c-9', [{ id: 'glass',
      status: 'rejected', rejectedWhy: 'no real screen' }], [],
    '2026-12-16T10:00:00.000Z');
    assert.equal(made.length, 1);
    assert.deepEqual(filed, made);
    assert.equal(filed[0].status, 'proposed');
    assert.equal(filed[0].client, 'c-9');
  });
