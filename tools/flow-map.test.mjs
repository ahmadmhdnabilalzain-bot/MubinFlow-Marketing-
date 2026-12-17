// The flow map is generated from the code and fails when it is stale,
// when a role on the path lacks a pack, or when a step has no gate
// (LEDGER 4ln). Faults are planted on a copy of the built map.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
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
    .map((g) => g.requirement).sort();
  const unproven = map.steps.flatMap((s) => s.requirements)
    .filter((r) => !r.proven).map((r) => r.id).sort();
  assert.deepEqual(open, unproven);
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
  const h = bad.steps.find((s) => s.id === 'hosting');
  h.requirements[0].proven = false;
  h.inCode = true;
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
  const r = bad.steps.find((x) => x.id === 'hosting').requirements
    .find((x) => x.id === 'hosting-connect');
  r.probes = [];
  r.proven = false;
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

test('the graph has the split, loops and approvals of 4lx', () => {
  const g = map.graph;
  const ids = g.nodes.map((n) => n.id);
  for (const id of ['site', 'logo', 'enough', 'premium', 'changes',
    'council', 'pay', 'hosting', 'live', 'open', 'brand', 'gather',
    'host-grant', 'host-set', 'host-check', 'host-revoke', 'host-guide',
    'host-ok', 'distinct', 'guide-have', 'guide-build', 'floorg', 'floor1',
    'floor2', 'free', 'corder']) {
    assert.ok(ids.includes(id), id);
  }
  const kinds = new Set(g.edges.map((e) => e.kind));
  for (const k of ['next', 'yes', 'no', 'loop', 'approval']) {
    assert.ok(kinds.has(k), k);
  }
  assert.ok(g.edges.some((e) => e.from === 'site' && e.kind === 'no'
    && e.to === 'logo'));
  assert.ok(g.edges.some((e) => e.from === 'site' && e.kind === 'yes'
    && e.to === 'brand'));
  assert.ok(!g.edges.some((e) => e.from === 'brand' && e.to === 'logo'));
  for (const by of ['client', 'creative-director', 'account-manager',
    'operations-manager']) {
    assert.ok(g.nodes.some((n) => n.kind === 'approval' && n.by === by),
      by);
  }
});

test('every agent has a model; none read from code is red', () => {
  for (const n of map.graph.nodes.filter((x) => x.kind === 'step'
    || x.kind === 'decision')) {
    for (const a of n.agents) assert.ok(a.model, `${n.id} ${a.role}`);
    if (n.agents.length === 0) assert.notEqual(n.state, 'proven', n.id);
  }
  const rt = JSON.parse(fs.readFileSync('org/runtime.json', 'utf8')).models;
  for (const s of map.steps) {
    for (const a of s.agents) assert.equal(a.model, rt[a.role], a.role);
  }
});

test('a node, split, loop or approval is red unless every proof holds', () => {
  for (const el of [...map.graph.nodes, ...map.graph.edges]) {
    const all = el.proof.every((p) => p.proven);
    if (el.proof.length > 0) {
      assert.equal(el.state === 'proven', all, el.id ?? el.from);
    }
  }
  const guides = map.graph.nodes.find((n) => n.id === 'floorg');
  assert.equal(guides.state, 'proven');
  assert.deepEqual(guides.agents.map((a) => a.role),
    ['creative-director']);
  assert.ok(map.graph.edges.filter((e) => e.kind === 'loop')
    .every((e) => e.proof.length > 0));
});

test('a graph element whose probe fails is refused', () => {
  const bad = clone(map);
  const n = bad.graph.nodes.find((x) => x.id === 'enough');
  n.proof[0].probes[0].problems = ['x does not export y'];
  assert.match(mapProblems(bad).join('\n'), /graph enough: .*x does not/);
});
