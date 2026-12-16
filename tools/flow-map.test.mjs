// The flow map is generated from the code and fails when it is stale,
// when a role on the path lacks a pack, or when a step has no gate
// (LEDGER 4ln). Faults are planted on a copy of the built map.
import test from 'node:test';
import assert from 'node:assert/strict';
import { buildFlowMap, flowMapProblems, render } from './flow-map.mjs';
import { mapProblems, staleProblems } from './lib/flow-map-check.mjs';

const clone = (m) => JSON.parse(JSON.stringify(m));
const map = buildFlowMap();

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

test('every step in code has a gate that exists', () => {
  for (const s of map.steps.filter((x) => x.inCode)) {
    assert.ok(s.gates.length > 0, `${s.id} has a gate`);
    for (const g of s.gates) assert.ok(g.found, `${s.id} ${g.fn}`);
  }
});

test('what 4lm describes and the code lacks is marked, not hidden', () => {
  const out = map.steps.filter((s) => !s.inCode).map((s) => s.id);
  for (const id of ['sign-up', 'council', 'motion-choice', 'payment',
    'hosting', 'adjustments']) assert.ok(out.includes(id), id);
  for (const s of map.steps.filter((x) => !x.inCode)) {
    assert.ok(s.reason, `${s.id} says why`);
  }
  assert.ok(map.gaps.some((g) => /minute/.test(g.gap)));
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

test('a step with no gate in code is refused', () => {
  const bad = clone(map);
  bad.steps.find((s) => s.id === 'build').gates = [];
  assert.match(mapProblems(bad)[0], /step build: no gate in code/);
});

test('a gate that is no longer exported is refused', () => {
  const bad = clone(map);
  bad.steps.find((s) => s.id === 'pictures').gates[1].found = false;
  assert.match(mapProblems(bad)[0], /gate .* is not exported/);
});

test('a step left out of the code needs its reason', () => {
  const bad = clone(map);
  delete bad.steps.find((s) => s.id === 'council').reason;
  assert.match(mapProblems(bad)[0], /not in code, no reason/);
});

test('a role without the shared website pack is marked, 4lp', () => {
  for (const [role, r] of Object.entries(map.roles)) {
    const marked = map.gaps.some((g) => g.role === role);
    assert.equal(marked, !r.websiteGuide, role);
  }
});
