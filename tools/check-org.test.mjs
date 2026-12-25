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
import { checkApprovals } from './lib/approvals.mjs';

const ORG = {
  agents: [agent('boss', null, ['worker']), agent('worker', 'boss', [])],
  stages: [{ id: 'onboarding' }], supportStages: [{ id: 'planning' }],
  rules: { majorStrategy: {} },
};
const art = (o = {}) => ({
  id: 'plan', stage: 'onboarding', producer: 'worker', consumers: 'all',
  inProduct: true,
  reviewers: ['boss'], signOff: 'boss',
  approval: { by: 'boss', when: 'major' }, ...o,
});
const LIFE = {
  onboarding: { order: ['plan'], artifacts: { plan: { needs: [],
    cadence: 'once', clientApproval: 'none', release: true,
    releasedBy: 'agent', releaseSeat: 'boss' } } },
  planning: { order: [], artifacts: {} },
};
const POLICY = {
  boss: { agent: 'boss', classes: [] },
  worker: { agent: 'worker', classes: [{ id: 'draft', what: 'draft',
    owner: 'worker', kind: 'internal', level0: 'alone', level1: 'alone',
    level2: 'alone', standing: null, person: null, inProduct: true,
    from: ['skills/x/SKILL.md'] },
  { id: 'launch', what: 'launch', owner: 'worker', kind: 'paid',
    level0: 'person', level1: 'person', level2: 'person', standing: null,
    person: 'client', inProduct: true, from: ['skills/x/SKILL.md'] },
  { id: 'post', what: 'post', owner: 'worker', kind: 'public',
    level0: 'person', level1: 'standing', level2: 'standing',
    standing: 'reply-rules', person: 'client', inProduct: true,
    from: ['skills/x/SKILL.md'] }] },
  all: { agent: 'all', classes: [] },
  standing: { default: 1, standingReleases: [{ id: 'reply-rules',
    name: 'Reply rules', owner: 'worker', basedOn: 'plan',
    mustState: ['platforms', 'reply classes', 'owner', 'end date'],
    fromLevel: 1,
    inProduct: true }] },
  never: { never: [{ id: 'no-price', what: 'a price', person: 'operator',
    from: ['skills/x/SKILL.md'] }] },
};
const SERVICES = { services: ['always', 'organic-social', 'paid',
  'paid-social', 'paid-search', 'search-optimisation', 'search-keywords',
  'email-and-messaging', 'conversion', 'website', 'agency-only',
  'logo-identity', 'standalone'].map(
  (id) => ({ id, available: id !== 'agency-only',
    ...(id === 'always' ? { artifacts: ['plan'] }
      : { artifacts: [], partOf: 'always' }) })),
  routes: ['marketing', 'website', 'logo', 'profile', 'content', 'ugc',
    'scheduling', 'campaigns', 'all-in-one',
    'all-in-one-plus-rework'].map((id) => ({
    id, name: id, available: false, pendingLead: 'boss', rounds: 1,
    services: id === 'marketing' ? ['always'] : ['always', 'standalone'],
    skips: [], conditional: [], roles: { producers: {}, signers: {} } })) };
const doc = { artifact: 'plan', when: 'always' };
const shot = (o = {}) => ({ person: 'client', verb: 'release',
  gesture: 'Do.', documents: [doc], ...o });
const SIMPLE = { person: 'client', gesture: 'Do.' };
const PRODUCT = {
  settings: { replies: { options: ['client', 'agents'], default: null,
    creates: 'reply-rules', when: 'agents', note: 'None until chosen.' },
  arabicCheck: { options: ['on', 'off'], default: 'on', note: 'Shown.' } },
  screens: {
    intake: shot(), recommendation: shot(),
    setup: shot(), terms: SIMPLE, strategy: shot(),
    plan: shot({ charges: 'content-creating-budget', renews: true,
      standing: ['reply-rules'] }),
    batch: shot({ actions: ['launch'] }),
    campaign: shot({ actions: ['launch'] }),
    queue: { person: 'named-on-class', gesture: 'Do.',
      persons: ['client', 'operator'] },
    grant: { person: 'named-on-grant', gesture: 'Do.', grants: [] },
    change: shot(),
    library: { person: 'client', shows: ['preview'], leaves: 'posted' },
    flagged: { person: 'named-on-item', holds: ['never-automatic'] },
    link: SIMPLE,
    switch: { person: 'client', on: 1, off: 2, default: 'on',
      level0: 'no approved plan' },
    order: shot({ verb: 'confirm', charges: 'service-price',
      after: 'terms', starts: 'after-charge', refund: 'none' }),
    concepts: shot({ verb: 'confirm' }),
    handover: shot({ actions: ['launch'] }),
    status: { person: 'client', gesture: 'Read.', shows: ['plan'] },
  } };
const PACKS = { worker: { templates: ['plan'] }, boss: { templates: [] } };

const RIVALS = { market: 'Dubai', staleAfterDays: 45,
  signedBy: 'marketing-strategist', categories: [{ category: 'cafes',
    accounts: [], readOn: null, signedBy: null, pending: 'On first use.' }] };

// The approval matrix that fits a fixture (LEDGER 4rd): one matter per
// sign-off seat, the seat above it as the org chart says.
function approvalsFor(arts, org) {
  const matters = {};
  for (const a of arts.filter((x) => x.signOff)) {
    matters[a.signOff] ??= { seat: a.signOff, consult: [], about: 'x',
      artifacts: [] };
    matters[a.signOff].artifacts.push(a.id);
  }
  const up = (id) => org.agents.find((g) => g.id === id)?.reportsTo ?? null;
  return { matters,
    escalation: Object.fromEntries(Object.keys(matters)
      .map((k) => [k, up(k)])),
    noApproval: arts.filter((a) => !a.signOff).map((a) => a.id) };
}

// Writes a fixture, lets `fn` change it, runs the CLI.
function run(fn = () => {}, extra = []) {
  const s = { org: structuredClone(ORG), arts: [art()],
    packs: structuredClone(PACKS), files: [],
    life: structuredClone(LIFE), policy: structuredClone(POLICY),
    services: structuredClone(SERVICES), product: structuredClone(PRODUCT),
    rivals: structuredClone(RIVALS),
    drop: [], texts: {}, models: { boss: 'm', worker: 'm' } };
  fn(s);
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'org-'));
  const put = (rel, text) => {
    fs.mkdirSync(path.dirname(path.join(root, rel)), { recursive: true });
    fs.writeFileSync(path.join(root, rel), text);
  };
  put('org/org.json', JSON.stringify(s.org));
  put('org/artifacts.json', JSON.stringify({ artifacts: s.arts }));
  put('org/approvals.json', JSON.stringify(approvalsFor(s.arts, s.org)));
  put('org/packs.json', JSON.stringify({ packs: s.packs }));
  put('org/services.json', JSON.stringify(s.services));
  put('org/product.json', JSON.stringify(s.product));
  for (const [k, v] of Object.entries(s.life)) {
    put(`org/lifecycle/${k}.json`, JSON.stringify(v));
  }
  for (const [k, v] of Object.entries(s.policy)) {
    put(`org/release-policy/${k}.json`, JSON.stringify(v));
  }
  put('skills/x/SKILL.md', '# x\n');
  put('skills/worker/templates/plan.md',
    '```\n# P (`plan`)\n\n- Release: who, date, level 1\n```\n');
  const FIX = 'packages/contract/tests/fixtures/marketing';
  const base = ['skills/worker/examples/plan-x.md', 'skills/boss/SKILL.md',
    'skills/worker/SKILL.md', 'packages/contract/src/marketing-art-plan.ts',
    `${FIX}/plan.json`, 'agents/boss/agent.md', 'agents/worker/agent.md'];
  for (const f of base) {
    put(f, f.includes('examples/')
      ? '# Plan (`plan`)\n\n- Status: signed off\n' : 'x\n');
  }
  put('org/runtime.json', JSON.stringify({ models: s.models }));
  put('org/category-rivals.json', JSON.stringify(s.rivals));
  for (const f of s.files) put(f, 'x\n');
  for (const [f, t] of Object.entries(s.texts)) put(f, t);
  for (const f of s.drop) fs.rmSync(path.join(root, f), { force: true });
  const out = spawnSync(process.execPath, [CLI, '--root', root, ...extra],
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

test('5dg: approvals may hold no cap or second number of rounds', () => {
  const none = { matters: {} };
  assert.deepEqual(checkApprovals(none, [], { agents: [] }), []);
  const two = checkApprovals({ ...none, maxReturns: 2, maxConsults: 2 },
    [], { agents: [] });
  assert.equal(two.length, 2, two.join());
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

test('an artifact without a template, schema or fixture fails', () => {
  for (const f of ['skills/worker/templates/plan.md',
    'packages/contract/src/marketing-art-plan.ts']) {
    fails((s) => { s.drop.push(f); }, 'artifact plan: no ');
  }
  fails((s) => { s.drop.push('packages/contract/tests/fixtures/marketing/'
    + 'plan.json'); }, 'no fixture');
});

test('an artifact without a finished example fails', () => {
  fails((s) => { s.drop.push('skills/worker/examples/plan-x.md'); },
    'no example');
});

test('an agent without a pack, definition or model fails', () => {
  fails((s) => { s.drop.push('skills/boss/SKILL.md'); }, 'no pack');
  fails((s) => { s.drop.push('agents/boss/agent.md'); }, 'no definition');
  fails((s) => { delete s.models.boss; }, 'no model in org/runtime.json');
});

test('a model for a stranger fails', () => {
  fails((s) => { s.models.ghost = 'm'; }, '"ghost" is not an agent');
});

test('only agents/<id>/agent.md may sit under agents', () => {
  fails((s) => { s.files.push('agents/boss/notes.md'); },
    'only agents/<id>/agent.md');
  fails((s) => { s.files.push('agents/readme.md'); }, 'only agents/');
});

test('a reserved name elsewhere fails', () => {
  for (const n of ['agent-notes.md', 'environment.json',
    'memory_store.json', 'deployment.yaml']) {
    fails((s) => { s.files.push(`docs/${n}`); }, 'reserved name prefix');
  }
});

test('a patches record fails; --allow-patches turns that off', () => {
  const file = 'packages/contract/tests/fixtures/marketing/plan.patches.json';
  const withText = (text) => (s) => { s.texts[file] = text; };
  const on = run(withText('[{"path":"a"}]'));
  assert.equal(on.status, 1);
  assert.ok(on.stdout.includes('holds 1 record'), on.stdout);
  assert.equal(run(withText('[{"path":"a"}]'), ['--allow-patches']).status, 0);
  assert.equal(run(withText('[]')).status, 0);
});

test('an example without a standard status is not finished', () => {
  fails((s) => { s.texts['skills/worker/examples/plan-x.md'] =
    '# Plan (`plan`)\n\n- Status: pending\n'; }, 'not a finished artifact');
});

test('an artifact in no service fails', () => {
  fails((s) => { s.services.services[0].artifacts = []; },
    'artifact plan: in no service');
});

test('the product file naming an unknown artifact fails', () => {
  fails((s) => { s.product.screens.batch.documents[0].artifact = 'ghost'; },
    'batch: "ghost" is not an artifact');
});

const waiting = (s) => {
  s.org.agents.push(agent('newbie', 'boss', []));
  s.org.agents[0].manages.push('newbie');
  s.packs.newbie = { awaitingPack: true, templates: [] };
  s.policy.newbie = { agent: 'newbie', classes: [] };
  s.models.newbie = 'm';
};

test('an agent whose pack is awaited needs no pack and no file', () => {
  const out = run(waiting);
  assert.equal(out.status, 0, out.stdout);
});

test('an agent that awaits its pack has no definition file', () => {
  fails((s) => { waiting(s); s.files.push('agents/newbie/agent.md'); },
    'agent newbie: awaits its pack, so it has no definition');
});

test('an agent whose pack exists stops saying it awaits it', () => {
  fails((s) => { waiting(s); s.files.push('skills/newbie/SKILL.md'); },
    'agent newbie: its pack exists; remove awaitingPack');
});

test('an agent with no pack that is not awaited is refused', () => {
  fails((s) => { waiting(s); delete s.packs.newbie.awaitingPack; },
    'agent newbie: no pack skills/newbie/SKILL.md');
});

test('a document of an awaited maker needs no template or example', () => {
  const out = run((s) => {
    waiting(s);
    s.arts.push(art({ id: 'cut', producer: 'newbie', reviewers: [],
      signOff: null, approval: undefined }));
    s.packs.newbie.templates = ['cut'];
    s.packs.worker.templates = ['plan'];
    s.life.onboarding.order.push('cut');
    s.life.onboarding.artifacts.cut = { needs: [], cadence: 'once',
      clientApproval: 'none', release: false };
    s.services.services[0].artifacts.push('cut');
    s.files.push('packages/contract/src/marketing-art-cut.ts',
      'packages/contract/tests/fixtures/marketing/cut.json');
  });
  assert.equal(out.status, 0, out.stdout);
});

test('a handed-over template names the new maker and stays put', () => {
  fails((s) => {
    waiting(s);
    s.packs.worker.handedOver = [{ artifact: 'plan', to: 'newbie' }];
  }, 'packs worker: handedOver plan names newbie, but worker makes it');
});

test('a pending category with no accounts passes', () => {
  assert.equal(run().status, 0);
});

test('a read category with no five accounts is refused', () => {
  fails((s) => {
    s.rivals.categories[0] = { category: 'cafes', readOn: '2020-01-01',
      signedBy: 'marketing-strategist', accounts: [] };
  }, 'category-rivals cafes: needs 5 accounts');
});
