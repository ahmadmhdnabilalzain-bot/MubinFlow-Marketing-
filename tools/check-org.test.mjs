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
const LIFE = {
  onboarding: { order: ['plan'], artifacts: { plan: { needs: [],
    cadence: 'once', clientApproval: 'none', release: true } } },
  planning: { order: [], artifacts: {} },
};
const POLICY = {
  boss: { agent: 'boss', classes: [] },
  worker: { agent: 'worker', classes: [{ id: 'draft', what: 'draft',
    owner: 'worker', kind: 'internal', level0: 'alone', level1: 'alone',
    level2: 'alone', standing: null, from: ['skills/x/SKILL.md'] }] },
  all: { agent: 'all', classes: [] },
  standing: { default: 1, standingReleases: [] },
  never: { never: [{ id: 'no-price', what: 'a price',
    from: ['skills/x/SKILL.md'] }] },
};
const PACKS = { worker: { templates: ['plan'] }, boss: { templates: [] } };

// Writes a fixture, lets `fn` change it, runs the CLI.
function run(fn = () => {}) {
  const s = { org: structuredClone(ORG), arts: [art()],
    packs: structuredClone(PACKS), files: [],
    life: structuredClone(LIFE), policy: structuredClone(POLICY) };
  fn(s);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'org-'));
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  put('org/org.json', JSON.stringify(s.org));
  put('org/artifacts.json', JSON.stringify({ artifacts: s.arts }));
  put('org/packs.json', JSON.stringify({ packs: s.packs }));
  for (const [k, v] of Object.entries(s.life)) {
    put(`org/lifecycle/${k}.json`, JSON.stringify(v));
  }
  for (const [k, v] of Object.entries(s.policy)) {
    put(`org/release-policy/${k}.json`, JSON.stringify(v));
  }
  put('skills/x/SKILL.md', '# x\n');
  put('skills/worker/templates/plan.md',
    '```\n# P (`plan`)\n\n- Release: who, date, level 1\n```\n');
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
  const out = run((s) => {
    s.arts[0].stage = 'planning';
    s.life = {
      onboarding: { order: [], artifacts: {} },
      planning: { order: ['plan'], artifacts: LIFE.onboarding.artifacts },
    };
  });
  assert.equal(out.status, 0, out.stdout);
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

test('a lifecycle that lacks an artifact fails', () => {
  fails((s) => { s.life.onboarding.artifacts = {}; },
    'artifact plan: no entry');
});

test('a lifecycle order that omits an artifact fails', () => {
  fails((s) => { s.life.onboarding.order = []; },
    '"plan" is missing');
});

test('a release class with an unknown owner fails', () => {
  fails((s) => { s.policy.worker.classes[0].owner = 'ghost'; },
    'owner "ghost"');
});

test('a standing release based on an unknown artifact fails', () => {
  fails((s) => {
    s.policy.standing.standingReleases.push({ id: 'cal', name: 'Cal',
      owner: 'worker', basedOn: 'ghost',
      mustState: ['limits', 'owner', 'end date'],
      fromLevel: 1 });
  }, 'basedOn "ghost"');
});

test('a stage without a lifecycle file fails', () => {
  fails((s) => { delete s.life.planning; }, 'lifecycle/planning.json');
});

test('an agent without a release-policy file fails', () => {
  fails((s) => { delete s.policy.boss; }, 'release-policy/boss.json');
});

test('a class in the wrong agent file fails', () => {
  fails((s) => {
    s.policy.boss.classes.push({ ...s.policy.worker.classes[0] });
  }, 'class draft owner is worker');
});

test('a class id twice across files fails', () => {
  fails((s) => {
    s.policy.boss.classes.push({ ...s.policy.worker.classes[0],
      owner: 'boss' });
  }, 'duplicate id');
});

test('an artifact in two stage files fails', () => {
  fails((s) => {
    s.life.planning = { order: ['plan'], artifacts: LIFE.onboarding.artifacts };
  }, 'artifact plan is twice');
});

test('a lifecycle row that lacks release fails', () => {
  fails((s) => { delete s.life.onboarding.artifacts.plan.release; },
    'artifact plan: release is missing');
});

test('release must agree with the template', () => {
  fails((s) => { s.life.onboarding.artifacts.plan.release = false; },
    'release is false but the template has');
});
