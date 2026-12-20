// LEDGER 4qp: no step of an order waits on a person of ours. Parked
// by LEDGER 4qq, and so not scanned: pricing, request-routing pricing and
// payment (see PARKED_4QQ in lib/no-person-waits.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { lifecycleViolations, sourceViolations, repoViolations }
  from './lib/no-person-waits.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const LIFE = path.join(root, 'org', 'lifecycle');
const ARTS = path.join(root, 'org', 'artifacts.json');

test('4qp: no org/lifecycle artefact is released by person or '
  + 'operator', () => {
  assert.deepEqual(lifecycleViolations(LIFE, ARTS), []);
});

test('4qp: no code path files a person actor or a person wait for an '
  + 'order step', () => {
  assert.deepEqual(repoViolations(root), []);
});

test('4qp: the release data itself reads client, agent or show', () => {
  const by = new Set();
  for (const f of fs.readdirSync(LIFE)) {
    const rows = JSON.parse(fs.readFileSync(path.join(LIFE, f), 'utf8'))
      .artifacts ?? {};
    for (const r of Object.values(rows)) if (r.release) by.add(r.releasedBy);
  }
  assert.deepEqual([...by].sort(), ['agent', 'client', 'show']);
});

test('4qp: planted violations are caught (the check can fail)', () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'qp-'));
  for (const f of fs.readdirSync(LIFE)) {
    fs.copyFileSync(path.join(LIFE, f), path.join(d, f));
  }
  const p = path.join(d, 'onboarding.json');
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8')
    .replace('"releasedBy": "client"', '"releasedBy": "person"'));
  assert.equal(lifecycleViolations(d, ARTS).length, 1);
  fs.writeFileSync(p, fs.readFileSync(p, 'utf8')
    .replace('"releasedBy": "agent"', '"releasedBy": "operator"'));
  assert.equal(lifecycleViolations(d, ARTS).length, 2);
  assert.equal(sourceViolations('tools/lib/x.mjs',
    "by: { kind: 'person', id: 'lead' }").length, 1);
  assert.equal(sourceViolations('packages/a/src/x.ts',
    'waitsFor: "a-person"').length, 1);
  assert.deepEqual(sourceViolations('apps/web/src/server/job-change.ts',
    'kind: "person"'), []);
});
