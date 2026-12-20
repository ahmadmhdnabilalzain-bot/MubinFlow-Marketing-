// LEDGER 4qp: no step of an order waits on a person of ours. Parked
// by LEDGER 4qq, and so not scanned: pricing, request-routing pricing and
// payment (see PARKED_4QQ in lib/no-person-waits.mjs).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  heldViolations, lifecycleViolations, repoViolations, sourceViolations,
  stepNameViolations, stepNamesIn, websiteFlowViolations,
} from './lib/no-person-waits.mjs';
import { SEQUENCE } from './lib/website-state.mjs';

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

const FLOW_FILES = ['tools/lib/brand-source.mjs', 'tools/lib/website-state.mjs',
  'packages/worker-service/src/order-steps.ts'];

test('4qp: no client order step is named for a person of ours', () => {
  const names = new Set(SEQUENCE);
  for (const f of FLOW_FILES) {
    for (const n of stepNamesIn(fs.readFileSync(path.join(root, f),
      'utf8'))) names.add(n);
  }
  assert.ok(names.has('website-concept') && names.has('payment'));
  assert.deepEqual(stepNameViolations(names), []);
});

test('4qp: the website flow holds no state for a person of ours', () => {
  assert.deepEqual(websiteFlowViolations(root), []);
});

test('4qp: the client words list no step the owner takes', () => {
  for (const l of ['en', 'ar']) {
    const text = fs.readFileSync(path.join(root, 'org', 'client-arabic',
      `${l}.json`), 'utf8');
    assert.doesNotMatch(text, /"step\.owner/);
  }
});

test('4qp: planted owner steps and held states are caught', () => {
  assert.equal(stepNameViolations(['pick', 'owner-go']).length, 1);
  assert.equal(stepNameViolations(['operator-review']).length, 1);
  assert.deepEqual(stepNamesIn("return { step: 'owner-go' };\n"
    + '  "payment": say("step.payment"),'), new Set(['owner-go',
    'payment']));
  assert.equal(heldViolations('tools/lib/brand-source.mjs',
    "why: 'held for a person'").length, 1);
  assert.equal(heldViolations('tools/lib/make-util.mjs',
    '// after two, a person decides').length, 1);
  assert.equal(heldViolations('tools/lib/website-state.mjs',
    "step: 'owner-go'").length, 1);
  assert.deepEqual(heldViolations('tools/other.mjs',
    'held for a person'), []);
});
