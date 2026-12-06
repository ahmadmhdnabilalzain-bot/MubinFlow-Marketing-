import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const CLI = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  'check-org.mjs');
const agent = (id, reportsTo, manages) => ({ id, reportsTo, manages });
const ORG = {
  agents: [agent('boss', null, ['worker']), agent('worker', 'boss', [])],
  stages: [{ id: 'onboarding' }], supportStages: [{ id: 'planning' }],
  rules: { majorStrategy: {} },
};
const art = (o = {}) => ({
  id: 'plan', stage: 'onboarding', producer: 'worker', consumers: 'all',
  reviewers: ['boss'], signOff: 'boss',
  approval: { by: 'boss', when: 'major' }, ...o,
});
const PACKS = { worker: { templates: ['plan'] }, boss: { templates: [] } };

// Writes a fixture, lets `fn` change it, runs the CLI.
function run(fn = () => {}) {
  const s = { org: structuredClone(ORG), arts: [art()],
    packs: structuredClone(PACKS), files: [] };
  fn(s);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'org-'));
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  put('org/org.json', JSON.stringify(s.org));
  put('org/artifacts.json', JSON.stringify({ artifacts: s.arts }));
  put('org/packs.json', JSON.stringify({ packs: s.packs }));
  put('skills/x/SKILL.md', '# x\n');
  for (const f of s.files) put(f, 'x\n');
  const out = spawnSync(process.execPath, [CLI, '--root', root],
    { encoding: 'utf8' });
  fs.rmSync(root, { recursive: true, force: true });
  return out;
}

function fails(fn, needle) {
  const out = run(fn);
  assert.equal(out.status, 1, out.stdout);
  assert.ok(out.stdout.includes(needle), `"${needle}" not in ${out.stdout}`);
}

test('a consistent org passes', () => {
  const out = run();
  assert.equal(out.status, 0, out.stdout);
  assert.equal(out.stdout.trim(), 'org ok');
});

test('unknown producer fails', () => {
  fails((s) => { s.arts[0].producer = 'ghost'; }, 'producer: "ghost"');
});

test('unknown signOff fails', () => {
  fails((s) => { s.arts[0].signOff = 'ghost'; }, 'signOff: "ghost"');
});

test('null signOff passes', () => {
  assert.equal(run((s) => { s.arts[0].signOff = null; }).status, 0);
});

test('unknown approval.by fails', () => {
  fails((s) => { s.arts[0].approval.by = 'ghost'; }, 'approval.by: "ghost"');
});

test('unknown consumer fails', () => {
  fails((s) => { s.arts[0].consumers = ['ghost']; }, 'consumers: "ghost"');
});

test('consumers ["all"] passes', () => {
  assert.equal(run((s) => { s.arts[0].consumers = ['all']; }).status, 0);
});

test('unknown reviewer fails', () => {
  fails((s) => { s.arts[0].reviewers = ['ghost']; }, 'reviewers: "ghost"');
});

test('duplicate artifact id fails', () => {
  fails((s) => { s.arts.push(art()); }, 'duplicate id');
});

test('artifact id must be kebab-case', () => {
  fails((s) => {
    s.arts[0].id = 'Bad_Id';
    s.packs.worker.templates = ['Bad_Id'];
  }, 'not kebab-case');
});

test('unknown stage fails', () => {
  fails((s) => { s.arts[0].stage = 'nowhere'; }, 'unknown stage');
});

test('a support stage is accepted', () => {
  assert.equal(run((s) => { s.arts[0].stage = 'planning'; }).status, 0);
});

test('missing template fails', () => {
  fails((s) => { s.packs.worker.templates = []; }, 'template plan is missing');
});

test('extra template fails', () => {
  fails((s) => { s.packs.boss.templates = ['more']; },
    'template more is not produced');
});

test('reportsTo that is not an agent fails', () => {
  fails((s) => { s.org.agents[1].reportsTo = 'ghost'; },
    'reportsTo "ghost"');
});

test('manages an unknown agent fails', () => {
  fails((s) => { s.org.agents[0].manages.push('ghost'); },
    'manages "ghost"');
});

test('manages and reportsTo must agree', () => {
  fails((s) => { s.org.agents[0].manages = []; }, 'does not manage it');
});

test('approval.when must map to a rule', () => {
  fails((s) => { s.arts[0].approval.when = 'odd'; },
    'approval.when "odd"');
});

test('a reserved file name under skills fails', () => {
  fails((s) => { s.files.push('skills/x/agent-notes.md'); },
    'reserved name prefix');
});
