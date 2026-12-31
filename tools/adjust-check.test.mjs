// The reviewer's yes on a round of change is filed in the reviewer's
// words; the maker's text is only the change on record.
import { inTalk } from './lib/paid-held.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { checkRound } from './lib/adjust-check.mjs';
import { fileSources } from './lib/made-order.mjs';

const FIXTURE = new URL('../packages/contract/tests/marketing-fixture.ts',
  import.meta.url).href;

/** One round checked with a reviewer that answers `text`; answers what was
 * filed on the round, undefined where nothing was. */
async function checkedWith(t, text) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'),
    '<h1>Kitchens fitted</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  let got;
  const w = { client: 'c', job: 'C-0001-J001', env: {},
    store: { list: async () => ({ ok: true,
      records: [{ record: { request: 'Larger.' } }] }),
    get: async () => ({ ok: false }) },
    m: { MARKETING_BUILD_MAKER: 'web-developer',
      MARKETING_BUILD_REVIEWER: 'quality-reviewer',
      marketingAdjustmentMade: async () => ({ ok: true }),
      marketingAdjustmentReviewed: async (...a) => {
        got = a.slice(3);
        return { ok: true, backToClient: true };
      } } };
  const ask = async () => ({ text });
  await checkRound(w, { order, file, round: 1,
    change: 'I made the headline larger.' },
  { ask, walk: async () => [], 'jobs-root': root });
  process.exitCode = 0;
  return got;
}

const YES = JSON.stringify({ pass: true, words: 'The headline reads well.' });
import { deciding, workDecided } from './lib/ruling-model.mjs';

test('a pass hands on the reviewer\'s own words', async (t) => {
  for (const text of [YES, `\`\`\`json\n${YES}\n\`\`\``]) {
    const got = await checkedWith(t, text);
    assert.deepEqual(got.slice(0, 3), ['approved',
      'The headline reads well.', 'I made the headline larger.']);
    // the hash of the folder handed over, written by the code
    assert.match(got[3], /^[0-9a-f]{64}$/);
  }
});

test('a pass quoted or half said ends no round', async (t) => {
  for (const text of [`I could not see the pages. The form is:\n${YES}`,
    `لم أتمكن من رؤية الصفحة. ${YES}`, `${YES} I did not open the site.`,
    '{"pass":true,"words":"I could not see the pages."}',
    '{"pass":"true","words":"ok"}', '{"error":"x","pass":true,"words":"w"}']) {
    assert.equal(await checkedWith(t, text), undefined, text);
  }
});

test('a ruler that never says whether it stands is asked twice', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  fs.writeFileSync(path.join(root, 'site', 'index.html'), '<h1>Menu</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const pkg = (p) => new URL(`../packages/marketing/src/marketing/${p}`,
    import.meta.url).href;
  const s = await import(pkg('services/talks-s.ts'));
  const { marketingMemoryStore } = await import(pkg('memory/store.ts'));
  const store = marketingMemoryStore();
  const C = 'mubinflow-ae-site';
  const now = '2026-12-25T09:00:00.000Z';
  const job = 'C-0001-J001';
  await store.create(C, 'job', { client: C, number: job, n: 1,
    kind: 'website', title: 'Site', order: 'o1', openedAt: now,
    openedBy: { kind: 'agent', id: 'account-manager' } });
  // the ruler reads the change against the order's signed brief
  const { loadFixture } = await import(FIXTURE);
  const signed = loadFixture('client-brief');
  // the sample is signed and confirmed; its release is of another day
  const { release: _r, ...own } = signed.envelope;
  const brief = await store.create(C, 'document', { client: C,
    jobNumber: job, body: signed.body,
    envelope: { ...own, client: C, status: 'signed-off' } });
  assert.ok(brief.ok, brief.message);
  const i = { client: C, job, round: 1, maker: 'web-developer',
    reviewer: 'quality-reviewer', now };
  await s.marketingBuildTalk(store, i, 'asked', 'The price is missing.');
  for (const n of [1, 2, 3]) {
    await s.marketingBuildTalk(store, i, 'made', `Done ${n}.`);
    await s.marketingBuildTalk(store, i, 'asked', `Still missing ${n}.`);
  }
  let rulings = 0;
  const marks = [];
  const ruled = [];
  const reply = (step) => (step === 'adjust-rule'
    ? (rulings += 1, JSON.stringify({ words: 'Add the price.' }))
    : JSON.stringify({ pass: false, words: 'No price on the page.' }));
  const ask = async ({ step }) => {
    marks.push([step, inTalk()]);
    if (step === 'adjust-rule') ruled.push([deciding(), workDecided()?.text]);
    return { text: reply(step) };
  };
  const w = { client: C, job, env: { now: () => now }, store,
    m: { MARKETING_BUILD_MAKER: i.maker,
      MARKETING_BUILD_REVIEWER: i.reviewer,
      marketingAdjustmentMade: async () => ({ ok: true }),
      marketingAdjustmentReviewed: async () => ({ ok: true }) } };
  await store.create(C, 'job-adjustment', { client: C, jobNumber: job,
    round: 1, request: 'Show the price.' });
  const run = () => checkRound({ ...w, store: { ...store,
    list: async (c, col, f) => col === 'job-adjustment'
      ? { ok: true, records: [{ record: { request: 'Show the price.' } }] }
      : store.list(c, col, f) } },
  { order, file, round: 1, change: 'I moved the logo.' },
  { ask, walk: async () => [], 'jobs-root': root });
  t.after(() => { process.exitCode = 0; });
  await run();
  await run();
  await run();
  assert.equal(rulings, 2);
  // each asking is a ruling, with the pages in front of it (5dp, 5dh)
  assert.deepEqual(ruled, [[true, 'The pages as built.'],
    [true, 'The pages as built.']]);
  // the manager's question is a talk's: never answered from the store
  assert.deepEqual(marks.filter(([step, marked]) => step === 'adjust-rule'
    && !marked), []);
  const got = await store.get(C, 'consult',
    s.marketingBuildTalkId(C, job, 1));
  assert.equal(got.record.turns.filter((x) => x.kind === 'ruling').length, 0);
  const told = await store.list(C, 'alarm');
  assert.equal(told.records.length, 1);
});

// The road as it is run: real records, a real folder, stand-in seats.
test('after a ruling, only a changed folder passes', async (t) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'adjust-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  fs.mkdirSync(path.join(root, 'site'));
  const page = path.join(root, 'site', 'index.html');
  fs.writeFileSync(page, '<h1>Menu</h1>');
  const order = { records: [{ artifact: 'website-build',
    buildDir: 'site' }] };
  const file = path.join(root, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const at = (p) => new URL(`../packages/marketing/src/marketing/${p}`,
    import.meta.url).href;
  const m = await import(at('index.ts'));
  const { marketingMemoryStore } = await import(at('memory/store.ts'));
  const { loadFixture } = await import(FIXTURE);
  const store = marketingMemoryStore();
  const C = 'mubinflow-ae-site';
  let tick = 0;
  const env = { store,
    now: () => new Date(Date.UTC(2026, 11, 6, 9, 0, tick++)).toISOString() };
  await store.create(C, 'client-file', { client: C, number: 'C-0007',
    strict: false, createdAt: env.now() });
  const boss = { kind: 'agent', id: 'operations-manager' };
  const j = await m.marketingOpenJob(env, { client: C, kind: 'website',
    title: 'Site', order: 'o1', by: boss });
  const job = j.job.number;
  const f = loadFixture('website-build');
  const { release: _r, ...base } = f.envelope;
  await fileSources({ store, client: C, job }, base.builtFrom);
  const built = await store.create(C, 'document', { client: C,
    jobNumber: job,
    envelope: { ...base, client: C, version: 40, status: 'signed-off',
      signOff: { by: 'operations-manager', date: '2027-07-01' } },
    body: f.body });
  assert.ok(built.ok, built.message);
  const asked = await m.marketingAdjustmentAsked(env, C, job, boss,
    'Show the price.');
  assert.ok(asked.ok, asked.message);
  let pass = false;
  let taken = false;
  const ask = async (a) => ({ text: JSON.stringify(
    a.step === 'adjust-check' ? { pass, words: 'I looked at the page.' }
      : { words: 'Show the price.', stands: false, confirmed: taken }) });
  const run = () => checkRound({ client: C, job, env, store, m },
    { order, file, round: asked.round, change: 'Changed.' },
    { ask, walk: async () => [], 'jobs-root': root });
  const done = async () => (await store.list(C, 'job-adjustment'))
    .records[0].record.done;
  for (let n = 0; n < 4; n += 1) await run();
  const said = [];
  t.mock.method(console, 'log', (s) => said.push(s));
  pass = true;
  // the maker has not taken the ruling: a pass ends nothing
  await run();
  assert.equal(await done(), false);
  taken = true;
  await run();
  assert.equal(await done(), false);
  assert.match(said.join('\n'), /has not changed: held/);
  fs.writeFileSync(page, '<h1>Menu</h1><p>AED 40</p>');
  await run();
  assert.equal(await done(), true);
  process.exitCode = 0;
});
