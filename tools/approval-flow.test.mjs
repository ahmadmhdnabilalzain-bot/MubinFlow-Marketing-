import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadApprovals } from './lib/approvals.mjs';
import { downstream, pullBack, readySteps } from './lib/approval-flow.mjs';
import { loadLifecycle } from './lib/split.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const org = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'));
const life = loadLifecycle(root, org).data;

test('4rd: steps whose inputs are ready start side by side', () => {
  const state = { 'client-brief': 'signed-off',
    'brand-guidelines': 'signed-off' };
  const ready = readySteps(life, state);
  assert.ok(ready.length >= 2, ready.join());
  assert.ok(!ready.includes('client-brief'));
  const none = readySteps(life, {});
  assert.ok(!none.includes('website-concept'));
});

test('4rd: a step waits until its needs are signed off', () => {
  const need = life.artifacts['website-concept'].needs
    .map((n) => n.artifact);
  const state = Object.fromEntries(need.map((n) => [n, 'draft']));
  assert.ok(!readySteps(life, state).includes('website-concept'));
  assert.ok(downstream(life, 'client-brief').includes('website-concept'));
  const ok = Object.fromEntries(need.map((n) => [n, 'signed-off']));
  assert.ok(readySteps(life, ok).includes('website-concept'));
});

test('4rd: a later seat pulls an earlier step back for rework', () => {
  const state = { 'client-brief': 'signed-off',
    'council-record': 'signed-off', 'website-concept': 'signed-off' };
  const r = pullBack({ matrix, lifecycle: life, state,
    artifact: 'council-record', bySeat: 'creative-director',
    reason: 'the site read changed the idea' });
  assert.equal(r.state['council-record'], 'rework');
  assert.equal(r.state['website-concept'], 'stale');
  assert.equal(r.record.decidedBy, 'creative-director');
  assert.ok(r.record.affected.includes('website-concept'));
});

test('4rd: a seat with no say, no reason, or a client step is refused', () => {
  const base = { matrix, lifecycle: life, state: {},
    artifact: 'council-record', reason: 'why' };
  assert.throws(() => pullBack({ ...base, bySeat: 'ppc-specialist' }),
    /no say/);
  assert.throws(() => pullBack({ ...base, bySeat: 'operations-manager',
    reason: ' ' }), /reason/);
  assert.throws(() => pullBack({ ...base, bySeat: 'operations-manager',
    clientApproved: true }), /approved by the client/);
});
