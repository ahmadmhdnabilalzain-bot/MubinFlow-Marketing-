// Every role that touches a website step holds the shared website
// guide (LEDGER 4lp), whether or not its own pack links to it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { WEBSITE_ROLES } from './build-agents.mjs';

const ROLES = ['account-manager', 'arabic-editor', 'client-onboarding',
  'copywriter', 'creative-director', 'cro-specialist',
  'generation-specialist', 'graphic-designer', 'gulf-reader',
  'managing-director', 'marketing-strategist', 'operations-manager',
  'project-manager', 'quality-reviewer', 'seo-specialist',
  'web-developer'];
const CHART = JSON.parse(fs.readFileSync('org/org.json', 'utf8'))
  .agents.map((r) => r.id);

test('the website path holds the roles of LEDGER 4lp and the concept\'s '
  + 'signer, all on the chart', () => {
  assert.deepEqual([...WEBSITE_ROLES].sort(), ROLES);
  assert.deepEqual(ROLES.filter((r) => !CHART.includes(r)), []);
});

test('each of them lists the website guide in its generated file', () => {
  for (const r of ROLES) {
    const head = fs.readFileSync(`agents/${r}/agent.md`, 'utf8')
      .split('\n').slice(0, 120).join('\n');
    assert.match(head, /skills\/website-guide/, r);
  }
});

test('a role off the website path does not', () => {
  const head = fs.readFileSync('agents/film-editor/agent.md', 'utf8')
    .split('\n').slice(0, 120).join('\n');
  assert.doesNotMatch(head, /skills\/website-guide/);
});

// Every council seat and every role named on a website step holds the
// guide (LEDGER 4lp): none is left out because its pack omits it.
const LIST = /const seats = \[([^\]]*)\]/.exec(fs.readFileSync(
  'packages/runner/src/council-members.ts', 'utf8'))?.[1] ?? '';
const SEATS = [...LIST.matchAll(/"([\w-]+)"/g)].map((m) => m[1]);

test('every council seat is on the website path and holds the guide', () => {
  assert.ok(SEATS.length >= 3, `seats found: ${SEATS}`);
  for (const s of SEATS) {
    assert.ok(WEBSITE_ROLES.includes(s), `${s} is not a website role`);
    const head = fs.readFileSync(`agents/${s}/agent.md`, 'utf8')
      .split('\n---\n')[0];
    assert.match(head, /skills\/website-guide"/, s);
  }
});

test('every role named on a website step is a website role', () => {
  const svc = JSON.parse(fs.readFileSync('org/services.json', 'utf8'))
    .services.find((s) => s.id === 'website');
  const arts = JSON.parse(fs.readFileSync('org/artifacts.json', 'utf8'))
    .artifacts.filter((a) => svc.artifacts.includes(a.id));
  // a sign-off seat, or a named client act; with neither, null is named
  const named = new Set(arts.flatMap((a) => [a.producer,
    ...(a.settledBy === 'client-pick' ? [] : [a.signOff]),
    ...(a.reviewers ?? [])]));
  assert.ok(named.size >= 10);
  assert.deepEqual([...named].filter((r) => !WEBSITE_ROLES.includes(r)),
    []);
});
