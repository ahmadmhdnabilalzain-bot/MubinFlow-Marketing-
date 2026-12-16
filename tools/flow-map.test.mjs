// The flow map is generated from the code and fails when it is stale,
// when a role on the path lacks a pack, or when a step has no gate
// (LEDGER 4ln). Faults are planted on a copy of the built map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFlowMap, flowMapProblems, render } from './flow-map.mjs';
import { mapProblems, staleProblems } from './lib/flow-map-check.mjs';

const clone = (m) => JSON.parse(JSON.stringify(m));
const map = buildFlowMap();
// the website-guide pack is named here so its probe finds a test (4lp)

test('the flow map on disk is what the code gives, with no problem', () => {
  assert.deepEqual(flowMapProblems(), []);
});

test('the map holds the steps of the website job, in order', () => {
  const ids = map.steps.map((s) => s.id);
  for (const id of ['sign-up', 'intake', 'concepts',
    'pictures', 'client-pick', 'payment', 'build', 'hosting',
    'adjustments', 'live-deploy']) {
    assert.ok(ids.includes(id), id);
  }
  assert.deepEqual(map.steps.map((s) => s.order),
    map.steps.map((_, i) => i + 1));
});

test('every gate a step names is exported', () => {
  for (const s of map.steps) {
    for (const g of s.gates) assert.ok(g.found, `${s.id} ${g.fn}`);
  }
});

test('what the ledger asks and the code lacks is a gap, not hidden', () => {
  const open = map.gaps.filter((g) => g.requirement)
    .map((g) => g.requirement);
  for (const id of ['signup-service', 'intake-logo-first', 'council-run',
    'pay-link', 'pay-order', 'adjust-chat']) assert.ok(open.includes(id), id);
  for (const s of map.steps) {
    for (const r of s.requirements) {
      assert.equal(r.proven, r.probes.length > 0
        && r.probes.every((p) => p.problems.length === 0), r.id);
      assert.equal(Boolean(r.gap), !r.proven, r.id);
    }
    assert.equal(s.inCode, s.requirements.every((r) => r.proven), s.id);
  }
});

test('each step lists its agents with a model, and what it passes', () => {
  for (const s of map.steps) {
    for (const a of s.agents) assert.ok(a.model, `${s.id} ${a.role}`);
    for (const p of s.passes) assert.ok(Array.isArray(p.to));
  }
  const intake = map.steps.find((x) => x.id === 'intake');
  assert.ok(intake.agents.some((a) => a.role === 'client-onboarding'));
  assert.ok(map.steps.find((x) => x.id === 'council').agents.length > 0);
});

test('every role on the path has a model and packs that exist', () => {
  assert.deepEqual(mapProblems(map), []);
  for (const r of Object.values(map.roles)) assert.ok(r.packs.length > 0);
});

test('a stale chart is refused', () => {
  const text = render(map);
  assert.deepEqual(staleProblems(text, text), []);
  assert.match(staleProblems(text, text.replace('intake', 'in-take'))[0],
    /differs from what the code gives/);
  assert.match(staleProblems(text, '')[0], /differs/);
});

test('a role whose pack is missing is refused', () => {
  const bad = clone(map);
  bad.packs['web-library'].exists = false;
  assert.match(mapProblems(bad).join('\n'),
    /role web-developer: pack web-library is missing/);
});

test('a role whose pack fails validate-pack is refused', () => {
  const bad = clone(map);
  bad.packs['taste'].validation = 'FAIL';
  assert.match(mapProblems(bad).join('\n'), /pack taste fails/);
});

test('a step marked in code with an unproven requirement is refused', () => {
  const bad = clone(map);
  bad.steps.find((s) => s.id === 'intake').inCode = true;
  assert.match(mapProblems(bad).join('\n'), /marked in code but/);
});

test('a failing probe on a stated requirement is refused', () => {
  const bad = clone(map);
  const r = bad.steps.find((s) => s.id === 'build').requirements[0];
  r.probes[0].problems = ['x.mjs does not export y'];
  assert.match(mapProblems(bad).join('\n'), /requirement build-done: x/);
});

test('a gate that is no longer exported is refused', () => {
  const bad = clone(map);
  bad.steps.find((s) => s.id === 'pictures').gates[1].found = false;
  assert.match(mapProblems(bad)[0], /gate .* is not exported/);
});

test('a requirement with no probe needs its gap text', () => {
  const bad = clone(map);
  const r = bad.steps.find((x) => x.id === 'council').requirements
    .find((x) => x.id === 'council-run');
  delete r.gap;
  assert.match(mapProblems(bad).join('\n'), /no probe and no gap text/);
});

test('a role without the shared website pack is marked, 4lp ' +
  '(website-guide)', () => {
  for (const [role, r] of Object.entries(map.roles)) {
    const marked = map.gaps.some((g) => g.role === role);
    assert.equal(marked, !r.websiteGuide, role);
  }
});
