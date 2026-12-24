// The chart reads each node's agents from the product's code
// (LEDGER 4lx, 4ln); a fault planted in the code is seen. Faults are
// planted in a small temporary tree; the real tree must be whole.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { codeAgents, stepAgentTable } from './lib/flow-agent-code.mjs';
import { buildFlowMap } from './flow-map.mjs';

const REAL = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const TABLE = 'packages/marketing/src/marketing/services/step-agents.ts';
const USER = 'packages/signup/src/flow.ts';
const arts = new Map([['website-build', { producer: 'web-developer',
  reviewers: ['quality-reviewer'] }]]);

function tree({ table, user }) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'agent-'));
  for (const [f, t] of [[TABLE, table], [USER, user]]) {
    fs.mkdirSync(path.dirname(path.join(root, f)), { recursive: true });
    fs.writeFileSync(path.join(root, f), t);
  }
  return root;
}
const TBL = 'export const MARKETING_STEP_AGENTS = {\n'
  + '  payment: { verb: "watches", agent: "account-manager" },\n'
  + '} as const;\n';
const USES = 'const a = marketingStepAgent("payment");\n';

test('a step agent in the table and used by code is read', () => {
  const root = tree({ table: TBL, user: USES });
  assert.deepEqual(codeAgents(root, ['step:payment'], arts),
    { roles: ['account-manager'], problems: [] });
});

test('planted: the table row is deleted', () => {
  const root = tree({ table: TBL.replace(/ {2}payment.*\n/, ''),
    user: USES });
  const r = codeAgents(root, ['step:payment'], arts);
  assert.deepEqual(r.roles, []);
  assert.match(r.problems[0], /not in the MARKETING_STEP_AGENTS/);
});

test('planted: no code calls the step any more', () => {
  const root = tree({ table: TBL, user: 'const a = 1;\n' });
  const r = codeAgents(root, ['step:payment'], arts);
  assert.deepEqual(r.roles, []);
  assert.match(r.problems[0], /no code calls marketingStepAgent/);
});

test('planted: an unknown reference is refused', () => {
  const root = tree({ table: TBL, user: USES });
  assert.match(codeAgents(root, ['nonsense'], arts).problems[0],
    /unknown agent reference/);
});

test('the real table gives every hosting step its agent', () => {
  const t = stepAgentTable(REAL);
  for (const id of ['sign-up', 'payment', 'hosting-answer', 'connection',
    'guide', 'dns-change', 'grant-close']) {
    assert.ok(t[id], id);
  }
});

test('the real chart: every node has agents read from code', () => {
  const g = buildFlowMap(REAL).graph;
  const bad = g.nodes.filter((n) => n.state !== 'proven');
  assert.deepEqual(bad.map((n) => n.id), []);
  // no grant, DNS change or revoke: we hold no client access (4rz)
  assert.deepEqual(g.nodes.filter((n) => ['host-grant', 'host-set',
    'host-revoke', 'ok-grant'].includes(n.id)), []);
  for (const id of ['start', 'floorg', 'pay', 'hosting', 'guide-have',
    'guide-build', 'host-guide']) {
    const n = g.nodes.find((x) => x.id === id);
    assert.ok(n.agents.length > 0, `${id} has an agent`);
    assert.ok(n.proof.every((p) => p.id !== 'agents'), id);
  }
});
