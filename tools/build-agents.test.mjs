import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import {
  generate, checkAgents, writeAgents, linkedPacks,
} from './build-agents.mjs';
import { scalarLines } from './lib/build-yaml.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = path.join(ROOT, 'tools/build-agents.mjs');

const TOOLS = {
  ping: { description: 'Say hello.',
    input_schema: { type: 'object', required: ['to'],
      properties: { to: { type: 'string', enum: ['a', 'b'] } } } },
};
const ORG = { agents: [
  { id: 'boss', title: 'Boss', group: 'lead', reportsTo: null,
    manages: ['aide'] },
  { id: 'aide', title: 'Aide', group: 'ops', reportsTo: 'boss',
    manages: [] },
], stages: [{ id: 'one', steps: ['aide does the thing'] }],
supportStages: [] };
const ARTS = { artifacts: [
  { id: 'brief', name: 'A brief', stage: 'one', producer: 'aide',
    consumers: ['boss'], reviewers: ['boss'], signOff: 'boss' },
] };
const PACKS = { packs: {
  boss: { kind: 'role' }, aide: { kind: 'role' },
  law: { kind: 'shared' }, dates: { kind: 'shared' },
} };
const LIFE = { stage: 'one', artifacts: { brief: {
  needs: [], cadence: 'once', clientApproval: 'none' } } };
const ALL = { agent: 'all', classes: [{ id: 'draft', what: 'Draft',
  owner: 'all', kind: 'internal', level0: 'alone', level1: 'alone',
  level2: 'alone', standing: null }] };
const OWN = (agent) => ({ agent, classes: [{ id: `${agent}-act`,
  what: 'Act', owner: agent, kind: 'paid', level0: 'person',
  level1: 'person', level2: 'standing', standing: 'rules' }] });
const STANDING = { standingReleases: [{ id: 'rules', name: 'Rules',
  owner: 'aide', basedOn: null, mustState: ['limits'], fromLevel: 2 }] };
const MODELS = { models: { boss: 'm-big', aide: 'm-small' } };

const put = (root, rel, data) => {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, typeof data === 'string' ? data
    : `${JSON.stringify(data, null, 2)}\n`);
};
const skill = (name, desc, body = '') => `---\nname: ${name}\n`
  + `description: >-\n  ${desc}\n---\n\n# ${name}\n${body}\n`;

function fixture() {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'build-agents-'));
  put(root, 'org/org.json', ORG);
  put(root, 'org/artifacts.json', ARTS);
  put(root, 'org/packs.json', PACKS);
  put(root, 'org/runtime.json', MODELS);
  put(root, 'org/lifecycle/one.json', LIFE);
  put(root, 'org/release-policy/all.json', ALL);
  put(root, 'org/release-policy/boss.json', OWN('boss'));
  put(root, 'org/release-policy/aide.json', OWN('aide'));
  put(root, 'org/release-policy/standing.json', STANDING);
  put(root, 'protocol/operating-protocol.md', '# Protocol\n\nBe good.\n');
  put(root, 'skills/boss/SKILL.md', skill('boss', 'Boss pack.'));
  put(root, 'skills/aide/SKILL.md', skill('aide', 'Aide pack.',
    'See [law](../law/SKILL.md).'));
  put(root, 'skills/aide/playbooks/p.md',
    'Dates: [d](../../dates/SKILL.md#x). Boss: [b](../../boss/SKILL.md).');
  put(root, 'skills/law/SKILL.md', skill('law', 'Law.'));
  put(root, 'skills/dates/SKILL.md', skill('dates', 'Dates.'));
  return root;
}

test('one file per agent, with the documented front matter keys', () => {
  const files = generate(fixture(), TOOLS);
  assert.deepEqual(Object.keys(files),
    ['agents/boss/agent.md', 'agents/aide/agent.md']);
  const text = files['agents/aide/agent.md'];
  assert.match(text, /^---\nname: marketing-aide\n/);
  assert.match(text, /\ndescription: Aide\. Aide pack\.\n/);
  assert.match(text, /\nmodel: m-small\n/);
  assert.match(text, /\ntools:\n {2}- type: agent_toolset_20260401\n/);
  assert.match(text, /\n {2}- type: custom\n {4}name: ping\n/);
  assert.match(text, /\n {10}enum: \[a, b\]\n/);
});

test('skills: the own pack, then linked shared packs, sorted', () => {
  const text = generate(fixture(), TOOLS)['agents/aide/agent.md'];
  const at = text.indexOf('skills:\n');
  assert.equal(text.slice(at, text.indexOf('tools:')),
    'skills:\n  - "../../skills/aide"\n  - "../../skills/dates"\n'
    + '  - "../../skills/law"\n');
  assert.ok(!text.includes('skills/boss'));
});

test('the body is protocol, then the role, then the pack line', () => {
  const text = generate(fixture(), TOOLS)['agents/aide/agent.md'];
  const body = text.slice(text.indexOf('<!-- GENERATED'));
  assert.ok(body.indexOf('# Protocol') < body.indexOf('## Your role'));
  assert.match(body, /\nBe good\.\n/);
  assert.match(body, /- You report to: `boss`/);
  assert.match(body, /`brief`: A brief/);
  assert.match(body, /standing release: `rules`/);
  assert.match(body, /`rules`: Rules/);
  assert.ok(body.trimEnd().endsWith('open `skills/aide/SKILL.md`.'));
});

test('a model missing for an agent is refused', () => {
  const root = fixture();
  put(root, 'org/runtime.json', { models: { boss: 'm' } });
  assert.throws(() => generate(root, TOOLS), /no model for aide/);
});

test('an agent with no pack directory is refused', () => {
  const root = fixture();
  fs.rmSync(path.join(root, 'skills/boss'), { recursive: true });
  assert.throws(() => generate(root, TOOLS), /no pack directory/);
});

test('a link to a pack that does not exist is refused', () => {
  const root = fixture();
  put(root, 'skills/aide/x.md', '[x](../ghost/SKILL.md)');
  assert.throws(() => generate(root, TOOLS), /pack "ghost"/);
});

test('links outside skills/ and to role packs are ignored', () => {
  const root = fixture();
  put(root, 'skills/aide/y.md', '[d](../../docs/a.md) [w](https://a.b/c)');
  const kinds = { boss: 'role', aide: 'role', law: 'shared',
    dates: 'shared' };
  assert.deepEqual(linkedPacks(root, 'aide', kinds), ['dates', 'law']);
});

test('a generated line over 80 characters is refused', () => {
  const root = fixture();
  put(root, 'protocol/operating-protocol.md', `${'x'.repeat(81)}\n`);
  assert.throws(() => generate(root, TOOLS), /is 81 characters/);
});

test('long strings fold within 80 and read back whole', () => {
  const s = `${'word '.repeat(30)}end: ${'a'.repeat(100)} \\u0041 "q" `
    + 'z'.repeat(30);
  const lines = scalarLines(s, 'description: ', 2);
  assert.ok(lines.every((l) => l.length <= 80));
  const joined = lines.map((l, i) => (i === 0 ? l.slice(13) : l.trimStart()))
    .map((l, i, all) => (i < all.length - 1 ? l.slice(0, -1) : l)).join('')
    .replace(/\\ /g, ' ');
  assert.equal(JSON.parse(joined), s);
});

test('check passes after a write and fails when anything drifts', () => {
  const root = fixture();
  writeAgents(root, TOOLS);
  assert.deepEqual(checkAgents(root, TOOLS), []);
  const drifted = { ping: { ...TOOLS.ping, description: 'Changed.' } };
  assert.match(checkAgents(root, drifted).join(), /aide\/agent.md is out/);
  put(root, 'protocol/operating-protocol.md', '# Protocol\n\nChanged.\n');
  assert.equal(checkAgents(root, TOOLS).length, 2);
  writeAgents(root, TOOLS);
  put(root, 'org/org.json', { ...ORG, agents: ORG.agents.map((a) => (
    a.id === 'aide' ? { ...a, title: 'Helper' } : a)) });
  assert.match(checkAgents(root, TOOLS).join(), /aide\/agent.md is out/);
});

test('check fails on a missing file and on any extra under agents/', () => {
  const root = fixture();
  writeAgents(root, TOOLS);
  fs.rmSync(path.join(root, 'agents/boss/agent.md'));
  put(root, 'agents/boss/notes.md', 'x');
  const bad = checkAgents(root, TOOLS).join('\n');
  assert.match(bad, /boss\/agent.md is missing/);
  assert.match(bad, /agents\/boss\/notes.md must not be under agents/);
});

test('the files in the repository are up to date with the data', () => {
  const run = spawnSync(process.execPath,
    ['--import', 'tsx', SCRIPT, '--check'], { encoding: 'utf8', cwd: ROOT });
  assert.equal(run.status, 0, run.stderr);
  assert.match(run.stdout, /up to date/);
});

test('the real files carry the seven tools and no shell', () => {
  const dir = path.join(ROOT, 'agents');
  const ids = fs.readdirSync(dir);
  assert.equal(ids.length, 17);
  for (const id of ids) {
    const text = fs.readFileSync(path.join(dir, id, 'agent.md'), 'utf8');
    const names = [...text.matchAll(/^ {4}name: (\w+)$/gm)].map((m) => m[1]);
    assert.deepEqual(names.sort(), ['artifact_read', 'artifact_submit',
      'escalate', 'release_request', 'review_record', 'signoff_decide',
      'task_update']);
    assert.ok(!/name: bash|name: write|name: edit/.test(text));
  }
});
