// Rehearsal of the build path after the owner's pick (LEDGER 4xe,
// 4xl, 4xm), on a fixture order in a temp folder: recorded stand-in
// makers, no model call, no picture call, no spend. The path map is
// in docs/verification/w-build-rehearsal.txt.
import { keeping } from './lib/arabic-full-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { storePicks } from './lib/pick-lock.mjs';
import { websiteOrderPort } from './lib/website-order-port.mjs';
import { runBound } from './lib/website-steps.mjs';
import { stateOf } from './lib/website-state.mjs';
import { ARABIC_GATE, standInGate } from './lib/arabic-headlines.mjs';

register();
const { clockOf } = await import('../apps/web/src/lib/job-clock.ts');

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'rehearsal-'));
const sign = (a) => ({ artifact: a, kind: 'sign-off' });
const FIVE = ['i1', 'i2', 'i3', 'i4', 'i5'];
const fixture = (extra = {}) => ({ client: 'c', brand: { kind: 'existing' },
  orderVersion: 1, job: 'agency-only', orderId: 'o1', pictures: 5,
  shortlist: FIVE.concat(), ownSite: true, judgeBy: 'owner',
  payments: [{ order: 'o1', paid: true }],
  signed: ['council-record', 'website-concept', 'website-concept-pictures'],
  records: ['council-record', 'concept-preview', 'website-concept',
    'website-concept-pictures'].map(sign), ...extra });
const put = (o) => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'o-')), 'order.json');
  fs.writeFileSync(f, JSON.stringify(o));
  return f;
};
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const REC = { client: 'c', jobNumber: 'C-0001-J001', pick: 'i3',
  order: ['i3', 'i1', 'i2', 'i4', 'i5'], comments: '', by: { name: 'Owner',
    role: 'client' }, firstAt: '2026-12-21T08:00:00.000Z',
  lockedAt: '2026-12-21T08:05:00.000Z', changes: 0,
  at: '2026-12-21T08:00:00.000Z' };
const portOf = (file, rec, at) => websiteOrderPort('c', { c: file },
  { main: async () => {} }, false, {}, storePicks({
    get: async () => ({ ok: true, record: rec }),
    list: async () => ({ ok: true, records: [] }) }, () => at));

test('4xm: the owner\'s pick starts the build at once, no lock wait',
  async () => {
    const f = put(fixture({ signed: ['council-record', 'website-concept',
      'concept-preview'] }));
    const s = await portOf(f, REC, '2026-12-21T08:01:00.000Z')
      .state('c', 'c');
    assert.equal(s.until, undefined, 'no clock wait on our own site');
    assert.equal(read(f).picks[0].pick, 'i3');
  });

test('4yc: a client job\'s pick starts the build at once too: no '
  + 'change window, no lock wait', async () => {
  const f = put(fixture({ ownSite: false, judgeBy: undefined,
    job: 'client', signed: ['website-concept'] }));
  const s = await portOf(f, REC, '2026-12-21T08:01:00.000Z')
    .state('c', 'c');
  assert.notEqual(s.step, 'pick-lock');
  assert.equal(read(f).picks[0].pick, 'i3');
});

const HEAD = 'Arabic first / بالعربية أولاً';
const docOf = (headline) => {
  const f = path.join(fs.mkdtempSync(path.join(dir, 'c-')), 'concept.json');
  fs.writeFileSync(f, JSON.stringify({ body: { landingConcepts: [
    { id: 'i3', headline }] } }));
  return f;
};
const withConcept = (headline = HEAD, extra = {}) => put(fixture({
  picks: [{ pick: 'i3', order: FIVE, by: { role: 'owner' } }],
  records: [...fixture().records, { artifact: 'website-concept',
    kind: 'sign-off', files: [docOf(headline)] }], ...extra }));
const stub = (log, step) => async () => {
  log.push(step);
  return { ok: true, records: [{ artifact: step, kind: 'make' }] };
};
const flowOn = (file) => ({ main: async (argv) => {
  const o = read(file);
  o.records.push(read(argv[2]));
  fs.writeFileSync(file, JSON.stringify(o));
} });

async function run(file, steps, log) {
  const makers = Object.fromEntries(steps.map((s) => [s, stub(log, s)]));
  makers[ARABIC_GATE] = standInGate;
  const seen = [];
  for (const s of steps) {
    assert.equal(stateOf(read(file)).step, s);
    const r = await runBound(s, { file, flow: flowOn(file), makers,
      jobNumber: 'j' });
    assert.equal(r.ok, true, JSON.stringify(r));
    seen.push(stateOf(read(file)).step);
  }
  return seen;
}

test('4xe: owner-judged, the made steps run straight to the build, '
  + 'no judge called, and the order then stops at the owner', async () => {
  const f = withConcept(HEAD, { motion: { motion: 'live-3d' } });
  const log = [];
  const seen = await run(f, ['website-visuals', 'website-design'], log);
  assert.deepEqual(seen, ['website-design', 'website-build']);
  assert.deepEqual(log, ['website-visuals', 'website-design']);
  const o = read(f);
  assert.deepEqual(o.ownerThrough.map((x) => x.step),
    ['website-visuals', 'website-design']);
  // the build is signed by the flow's own build command; then only the
  // owner's approval is left
  o.signed.push('website-build');
  assert.equal(stateOf(o).step, 'approve');
});

test('a step the flow would refuse is stopped before it is paid for',
  async () => {
    const f = withConcept();
    const log = [];
    const r = await runBound('website-visuals', { file: f, jobNumber: 'j',
      flow: { ...flowOn(f), earlyFaults: () => ['the copy is not signed'] },
      makers: { [ARABIC_GATE]: standInGate,
        'website-visuals': stub(log, 'website-visuals') } });
    assert.equal(r.ok, false);
    assert.match(r.message, /the copy is not signed/);
    assert.deepEqual(log, [], 'nothing was made');
  });

test('a client job is not passed on: its made step waits for a judge',
  async () => {
    const f = withConcept(HEAD, { ownSite: false, judgeBy: undefined,
      job: 'client', spend: { cap: 3 } });
    const r = await runBound('website-visuals', { file: f,
      flow: flowOn(f), jobNumber: 'j', makers: { [ARABIC_GATE]: standInGate,
        'website-visuals': stub([], 'website-visuals') } });
    assert.equal(r.ok, true);
    assert.equal(stateOf(read(f)).step, 'ready-to-judge');
    assert.equal(read(f).ownerThrough, undefined);
  });

test('4xm: the bar reads step, steps done and minutes from the '
  + 'measured table, in minutes and never days', () => {
  const facts = { paid: true, documentsIn: false, built: false,
    checked: false, live: false, buildStarted: true };
  const p = clockOf(facts, { order: { waiting: false, left: 30,
    slower: false } });
  assert.equal(p.current, 'building');
  assert.equal(p.done, 2);
  assert.ok(p.left >= 30 && p.left <= 60, `left ${p.left} min`);
  assert.ok(p.percent > 0 && p.percent < 100);
});

const { siteQaFaults } = await import('./lib/site-qa.mjs');
const { banFaults } = await import('./lib/website-build-maker.mjs');
const { vitalsRefusals } = await import('./lib/build-seo-gate.mjs');

test('4xe: the hard checks name a dead link, a covered control, a '
  + 'console error and a missing alt on a built page', async () => {
  const d = fs.mkdtempSync(path.join(dir, 'site-'));
  fs.writeFileSync(path.join(d, 'index.html'), '<!doctype html><html '
    + 'lang="en" dir="ltr"><head><meta charset="utf-8"><title>t</title>'
    + '<script>setTimeout(()=>{ nothere.run(); }, 20)</script></head>'
    + '<body><main><h1>Systems</h1><button id="go">Book</button>'
    + '<a href="/gone.html">Gone</a><img src="data:image/gif;base64,'
    + 'R0lGODlhAQABAAAAACw="></main><div style="position:fixed;inset:0">'
    + '</div></body></html>');
  const f = (await siteQaFaults(path.join(d, 'index.html'))).join('\n');
  assert.match(f, /dead link/);
  assert.match(f, /control covered/);
  assert.match(f, /page error/);
  assert.match(f, /alt/i);
});

test('4sd bans and the speed run stand in front of the build', async () => {
  assert.ok(banFaults('<h1 style="background:linear-gradient(#a0f,#0af);'
    + '-webkit-background-clip:text">Hi</h1>').length > 0);
  // a build is never passed unmeasured: no lighthouse, no pass
  const out = await vitalsRefusals({ buildDir: 'build' },
    path.join(dir, 'order.json'), { PATH: '', CHROME_PATH: '/nope' });
  assert.ok(out.length > 0 && /website-build/.test(out[0]), out);
});

// LEDGER 4qg, 4mn: the concept's Arabic headlines are approved by the
// Arabic editor (Claude only) before any step builds on the pick. The
// gate is a recorded stand-in (4sm): no seat is called.
const visuals = (f, makers) => runBound('website-visuals', { file: f,
  flow: flowOn(f), jobNumber: 'j', makers });
const gateOf = (log, r) => async (lines) => {
  log.push(lines[0].ar);
  return r;
};

test('4mn: no step builds on the pick before the Arabic editor has '
  + 'approved the headline; no gate, no step', async () => {
  const f = withConcept();
  const log = [];
  const r = await visuals(f, { 'website-visuals': stub(log, 'v') });
  assert.equal(r.ok, false);
  assert.match(r.message, /Arabic editor has not approved/);
  assert.deepEqual(log, []);
});

test('4mn: the approval is asked once, filed with its hash and its '
  + 'Claude models, and then the step runs', async () => {
  const f = withConcept();
  const log = [];
  const gate = gateOf(log, { approved: true,
    models: ['claude-opus-5-6', 'claude-sonnet-5-6'] });
  const r = await visuals(f, { 'website-visuals': stub(log, 'v'),
    [ARABIC_GATE]: gate });
  assert.equal(r.ok, true, JSON.stringify(r));
  assert.deepEqual(log, ['بالعربية أولاً', 'v']);
  const a = read(f).arabicHeadlines;
  assert.equal(a.approved, true);
  assert.equal(a.concept, 'i3');
  assert.match(a.hash, /^[0-9a-f]{64}$/);
});

test('4mn: a held review, or any model that is not Claude, refuses',
  async () => {
    for (const r of [{ approved: false, models: ['claude-opus-5-6'],
      heldBecause: 'a fault stands' }, { approved: true,
      models: ['claude-opus-5-6', 'gemini-3-pro'] }]) {
      const f = withConcept();
      const log = [];
      const gate = gateOf([], r);
      // a refusal reaches the writer, who says in its words it stands
      gate.say = () => async (_r, _m, task) => keeping(task, JSON.stringify({
        settled: true, words: 'I accept that my headline does not stand.',
        open: [] }));
      const out = await visuals(f, { 'website-visuals': stub(log, 'v'),
        [ARABIC_GATE]: gate });
      assert.equal(out.ok, false);
      assert.deepEqual(log, []);
    }
  });

test('4mn: a headline changed after the approval is not approved, and '
  + 'a headline with no Arabic is refused', async () => {
  const f = withConcept();
  await visuals(f, { 'website-visuals': stub([], 'v'),
    [ARABIC_GATE]: gateOf([], { approved: true,
      models: ['claude-opus-5-6'] }) });
  const o = read(f);
  const { arabicHeadlineProblems } = await import(
    './lib/arabic-headlines.mjs');
  const c = { id: 'i3', headline: 'Arabic first / بالعربية دائماً' };
  assert.ok(arabicHeadlineProblems('website-build', o, c).length > 0);
  const e = { id: 'i3', headline: 'English only' };
  assert.match(arabicHeadlineProblems('website-design', o, e)[0],
    /no Arabic/);
  assert.deepEqual(arabicHeadlineProblems('website-concept', o, e), []);
});

test('4xm: a static site\'s steps ahead carry no motion step',
  () => {
    const base = fixture({ picks: [{ pick: 'i3', order: FIVE,
      by: { role: 'owner' } }] });
    const moving = stateOf({ ...base, motion: { motion: 'film' } });
    const still = stateOf({ ...base, motion: { motion: 'live-3d' } });
    assert.ok(moving.ahead.includes('website-motion'));
    assert.ok(!still.ahead.includes('website-motion'));
    assert.deepEqual(still.ahead, moving.ahead.filter((s) =>
      s !== 'website-motion'));
  });

// LEDGER 4wa: the lines of `order.working-time` and
// `order.needs-you-time` are held in English until the Arabic gate
// (Claude seats, a paid call) has approved their Arabic. Open row.
test('4wa: the working lines carry Arabic in the Arabic slot',
  { todo: 'needs the Arabic gate run (paid): see the report' },
  async () => {
    const { marketingClientLine } = await import(
      '../packages/contract/src/index.ts');
    for (const id of ['order.working-time', 'order.needs-you-time']) {
      const l = marketingClientLine(id, { what: 'w', time: 't',
        step: 's' });
      assert.notEqual(l.ar, l.en, `${id} is English in the Arabic slot`);
    }
  });

test('4mn: the gate is no step maker: walking the makers never calls it',
  async () => {
    const { makersFor } = await import('./lib/website-makers.mjs');
    const m = makersFor({ arabicGate: async () => ({ approved: true }) });
    assert.equal(typeof m[ARABIC_GATE], 'function');
    assert.ok(!Object.keys(m).some((k) => /arabic/.test(k)));
    assert.ok(Object.values(m).every((f) => f !== m[ARABIC_GATE]));
  });
