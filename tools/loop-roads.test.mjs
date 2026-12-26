// Every road of the app to the generation loop, walked with the real
// code, the shipped loop config and a stand-in model command (USD 0):
// each must reach the model. A road that loses its job folder is refused
// before that first call, and its test fails.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import './lib/own-site-fixture.mjs';
import './lib/ts-load.mjs';
import { useSpawn } from './lib/claude-spawn.mjs';
import { fakeClaude, stepOf } from './lib/gen-loop-fake.mjs';
import { openGate } from './lib/pre-make.mjs';
import { stepAsk } from './lib/gen-loop-testkit.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'loop-roads-'));
const JOBS = path.join(tmp, 'jobs');
process.env.MF_CLAUDE_UNCAPPED_FILE = path.join(tmp, 'uncapped.json');
fs.writeFileSync(process.env.MF_CLAUDE_UNCAPPED_FILE,
  JSON.stringify({ CLAUDE_UNCAPPED_DURING_BUILD: true }));
delete process.env.MF_JOBS_ROOT;
// a guide gap of a call with no root is kept here, never in our own jobs
process.env.MF_GAPS_DIR = path.join(tmp, 'gaps');
const calls = [];
useSpawn(fakeClaude(calls));
test.after(() => useSpawn(null));

/** The road runs as far as the stand-in answers let it; what matters is
 * that the model was reached and no job was refused for its folder. */
async function reaches(road) {
  const before = calls.length;
  const said = await road().then((r) => JSON.stringify(r ?? null),
    (e) => String(e?.message ?? e));
  assert.doesNotMatch(said, /no job folder/);
  assert.ok(calls.length > before, `no model call: ${said.slice(0, 300)}`);
}

const host = (f) => import(`../packages/host-prod/src/${f}.ts`);

// one test a maker: each has its own call to the loop. The order names
// no sector, so no study runs before the maker's own draft
for (const step of ['website-visuals', 'website-build']) {
  test(`website: the host's ${step} maker reaches the loop`, async () => {
    const { websiteMakers } = await host('website-makers');
    const concept = { id: 'c1', centralIdea: 'one idea', palette:
      ['112233'], layout: ['hero'], heroTreatment: 'glass',
    lookAndFeel: 'calm' };
    const { makers } = await websiteMakers({ MF_JOBS_ROOT: JOBS }, {
      ask: stepAsk(async (r) => {
        calls.push({ step: stepOf(r.system), model: r.model });
        return { text: 'a prompt', costUsd: 0 };
      }),
      read: () => ({ body: { landingConcepts: [concept] } }),
      premake: openGate(), wordmark:
        'docs/briefs/site-v3-client/brand/mubinflow-wordmark-ink.svg',
      image: async () => ({ png: Buffer.from('x'), costUsd: 0 }) });
    const order = { records: [{ artifact: 'website-concept',
      files: ['c.json'] }], picks: [{ concept: 'c1' }], spend: null };
    await reaches(() => makers[step]({ order, jobNumber: 'INT-road-web',
      file: path.join(tmp, step, 'order.json') }));
  });
}

test('logo: the host\'s makers reach the loop', async () => {
  const { hostLogoMakers } = await host('logo-host');
  const { cafeBrief, cafeSheet } = await import('./lib/logo-fixture.mjs');
  const { fileRecords } = await import(
    '../packages/worker-service/src/records.ts');
  const dir = path.join(JOBS, 'logo', 'cafe', 'o1');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'sheet.json'),
    JSON.stringify(cafeSheet()));
  fs.writeFileSync(path.join(dir, 'brief.json'), JSON.stringify(cafeBrief));
  const makers = await hostLogoMakers({},
    fileRecords(path.join(tmp, 'records')), JOBS);
  await reaches(() => makers.brief('cafe', 'o1'));
});

test('search: the host\'s seat reaches the loop', async () => {
  const { askOf } = await host('model-ask');
  const ask = await askOf({ MF_JOBS_ROOT: JOBS },
    { service: 'seo-geo' });
  await reaches(() => ask({ role: 'seo-specialist', system: 's',
    task: 't' }));
});

test('paid ads: the host\'s creative seat reaches the loop', async () => {
  const { askOf } = await host('model-ask');
  const ask = await askOf({ MF_JOBS_ROOT: JOBS }, {
    job: 'INT-ads-creatives', capEnv: 'MARKETING_ADS_CAP_USD',
    service: 'paid-social' });
  await reaches(() => ask({ role: 'copywriter', system: 's',
    task: 't' }));
});

// hostReadBack writes nothing while the review is held (4ts): its writer
// is this askOf call, made with the job it names. It is past the loop's
// folder check; the gateway's sector door then refuses it, since a
// read-back has no order file
test('first chat: the read-back writer is past the folder check',
  async () => {
    const { askOf } = await host('model-ask');
    const write = await askOf({ MF_JOBS_ROOT: JOBS }, {
      job: 'INT-road-read-back', service: 'website' });
    const said = await write({ role: 'client-onboarding', system: 's',
      task: 't' }).then(() => '', (e) => e.message);
    assert.doesNotMatch(said, /no job folder/);
    assert.match(said, /carries no order file/);
  });

const orderIn = async (tweak) =>
  (await import('./lib/social-lang-cases.mjs')).orderIn(['en'], tweak);

test('social: the order\'s writer reaches the loop through the wiring',
  async () => {
    const { loopWriter } = await import('./lib/social-loop.mjs');
    const { claudeAsk } = await import('./lib/claude-ask.mjs');
    const o = await orderIn((fakes) => {
      fakes.agents.write = loopWriter(claudeAsk); });
    await reaches(() => o.make({ post: 1 }));
  });

test('social: the layout agent reaches the loop through the wiring',
  async () => {
    const { designerAgent } = await import('./lib/social-layout-agent.mjs');
    const { claudeAsk } = await import('./lib/claude-ask.mjs');
    const o = await orderIn((fakes) => {
      fakes.designer = designerAgent(claudeAsk); });
    await reaches(() => o.make({ post: 1 }));
  });

test('social: the direction step reaches the loop through its seam',
  async () => {
    const { C, O } = await import('./lib/social-lang-cases.mjs')
      .then((m) => ({ C: m.C, O: m.O }));
    const o = await orderIn();
    // the owner's lifts name pieces p1 to p4 of this order, and a lift
    // used is claimed in the repository itself: direct p5, a carousel
    const piece = (await o.make({ post: 6 }))[4];
    await reaches(() => o.ports.direct(C, O, piece,
      'warmer light, closer shot'));
  });

test('runner: a session on the loop reaches the model', async () => {
  const { loopSession } = await import('./lib/gen-loop-session.mjs');
  const { createRunner } = await import('../packages/runner/src/index.ts');
  const inner = { run: async (r) => {
    calls.push({ step: stepOf(r.system), model: r.model });
    return { reason: 'finished', turns: 1, costMicros: 0, usage: {
      inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };
  } };
  const at = { instant: '2026-12-06T09:00:00.000Z', date: '2026-12-06' };
  const runner = createRunner({ root: path.resolve(import.meta.dirname,
    '..'), limits: { maxTurns: 5, maxSeconds: 30,
    maxCostMicros: 5_000_000 }, jobsRoot: JOBS, services: ['website'],
  clock: { now: async () => ({ ok: true, instant: at.instant }),
    localDate: async () => ({ ok: true, date: at.date }) },
  session: loopSession(inner), sink: { event: () => {} },
  ids: () => '00000000-0000-4000-8000-000000000001' });
  const task = { id: '00000000-0000-4000-8000-0000000000f1', client:
    'demo-bakery', agent: 'client-onboarding', artifact:
    'access-checklist', step: 'start', todo: 'Take the start step.',
  builtFrom: [], period: '2026-12-01-31d', version: 1, state: 'running',
  createdAt: at.instant, jobNumber: 'INT-road-runner' };
  await reaches(() => runner.run(task.client, { task, tools: {
    call: async () => ({ ok: true, value: {} }) } }));
});
