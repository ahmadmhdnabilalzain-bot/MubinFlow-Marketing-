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
