// The website order in code (LEDGER 4lm, 4lo, 4lc): intake and council
// before the concept, a binding pick, the client's choice of motion, and
// payment before the build. Each rule here fails when it is broken.
import './lib/open-hold-for-tests.mjs';
import { receiveEvent } from './payment-event.fixture.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { loadLifecycle } from './lib/split.mjs';
import { signedIntake } from './lib/intake-testkit.mjs';
import { goodFiles, today, writeSite } from './lib/seo-geo-fixture.mjs';
import { addLive3d } from './lib/rich-media-fixture.mjs';
import { intakeProblems } from './lib/intake-gate.mjs';
import {
  councilProblems, designBuildProblems, heldNeeds, jobConditions,
  motionChoiceProblems, motionOf, onlyWhenProblems, payProblems, shortlistOf,
} from './lib/order-wiring.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), 'utf8'));
const life = loadLifecycle(root, read('org/org.json')).data.artifacts;
const council = read('packages/contract/tests/fixtures/marketing/'
  + 'council-record.json').body;
const tool = path.join(root, 'tools', 'visual-flow.mjs');
const names = (needs) => needs.map((n) => n.artifact);

test('the concept needs the intake and a council record', () => {
  assert.deepEqual(names(life['website-concept'].needs),
    ['client-brief', 'council-record']);
  assert.deepEqual(heldNeeds(life['website-concept'], {}),
    ['client-brief', 'council-record']);
});

test('an upgrade also needs the website study; a new site does not', () => {
  const up = heldNeeds(life['website-concept'], { scenario: 'upgrade' });
  assert.deepEqual(up, ['client-brief', 'council-record',
    'assessment-website']);
  assert.deepEqual(jobConditions({ scenario: 'new' }), []);
  assert.deepEqual(jobConditions({ scenario: 'upgrade' }),
    ['site-is-upgrade']);
});

test('strategy, brand and brief are cited, never required', () => {
  const need = new Set(heldNeeds(life['website-concept'],
    { scenario: 'upgrade' }));
  for (const c of names(life['website-concept'].cites)) {
    assert.ok(!need.has(c), `${c} is not a need`);
  }
  assert.deepEqual(names(life['website-concept'].cites).sort(),
    ['brand-guidelines', 'marketing-strategy', 'website-brief']);
});

test('a council needs three members, two models, five, five minutes',
  () => {
    assert.deepEqual(councilProblems(council), []);
    const edit = (f) => { const b = structuredClone(council); f(b);
      return councilProblems(b); };
    assert.match(edit((b) => { b.members.pop(); })[0], /fewer than three/);
    assert.match(edit((b) => b.members.forEach((m) => {
      m.model = 'claude-sonnet-5-5'; }))[0], /one model/);
    assert.match(edit((b) => { b.timing.seconds = 301; })[0],
      /301s is not within 300s/);
    assert.match(edit((b) => { b.five.pop(); })[0], /five distinct/);
    assert.match(edit((b) => { b.drafts[0].backedBy = [b.drafts[0]
      .draftedBy]; })[0], /no drafter and backer/);
  });

test('5bb: a film or pre-made 3D has motion to make, live 3D does not', () => {
  const row = life['website-motion'];
  assert.match(onlyWhenProblems('website-motion', row, {})[0],
    /skipped by rule/);
  for (const m of ['live-3d']) {
    assert.equal(onlyWhenProblems('website-motion', row,
      { motion: { motion: m } }).length, 1);
  }
  for (const m of ['made-3d', 'film']) {
    assert.deepEqual(onlyWhenProblems('website-motion', row,
      { motion: { motion: m } }), []);
  }
  assert.deepEqual(onlyWhenProblems('website-copy', life['website-copy'],
    {}), []);
});

test('the build needs the motion only when the client chose it', () => {
  const row = life['website-build'];
  assert.ok(!heldNeeds(row, { motion: { motion: 'live-3d' } })
    .includes('website-motion'));
  assert.ok(heldNeeds(row, { motion: { motion: 'made-3d' } })
    .includes('website-motion'));
  assert.ok(heldNeeds(row, { motion: { motion: 'live-3d' } })
    .includes('website-motion-choice'));
});

test('the pick is binding: every later step builds the picked design',
  () => {
    const order = { picks: [{ pick: 'b' }] };
    assert.deepEqual(designBuildProblems('website-visuals',
      { design: 'b' }, order), []);
    assert.match(designBuildProblems('website-visuals', { design: 'a' },
      order)[0], /builds a, the pick is b/);
    assert.match(designBuildProblems('website-design', { design: 'b' },
      {})[0], /no pick is recorded/);
    assert.deepEqual(designBuildProblems('website-copy', {}, {}), []);
  });

test('the director\'s shortlist gates what the client may pick', () => {
  const body = { ranking: [{ concept: 'a', bar: 'premium' },
    { concept: 'b', bar: 'not premium' }] };
  assert.deepEqual(shortlistOf(body), ['a']);
  assert.deepEqual(shortlistOf({ ...body, shortlist: ['b'] }), ['b']);
});

test('the motion choice needs no pick and names its chooser', () => {
  const order = { job: 'client', picks: [{ pick: 'a' }] };
  const ok = { motion: 'film', by: { role: 'client' } };
  assert.deepEqual(motionChoiceProblems(ok, order), []);
  // 5dq: asked before payment, so before any pick exists
  assert.deepEqual(motionChoiceProblems(ok, { job: 'client' }), []);
  assert.match(motionChoiceProblems({ ...ok, motion: 'x' }, order)[0],
    /not live-3d, film or made-3d/);
  assert.match(motionChoiceProblems({ ...ok, by: { role: 'owner' } },
    order)[0], /the client chooses/);
  assert.match(motionChoiceProblems(ok, { ...order, job: 'agency-only' })[0],
    /our own site the owner chooses/);
});

test('payment gates the build, our own site only by its stand-in', () => {
  const row = life['website-build'];
  assert.equal(row.needsPaid, true);
  const mine = { orderId: 'acme-site' };
  assert.match(payProblems(row, { ...mine, payments: [] })[0],
    /order acme-site is not paid/);
  assert.deepEqual(payProblems(row, { ...mine, payments: [
    { order: 'acme-site', paid: true }] }), []);
  // another order's payment does not count (LEDGER 4lt)
  assert.match(payProblems(row, { ...mine, payments: [
    { order: 'bolt-site', paid: true }] })[0], /order acme-site is not paid/);
  assert.match(payProblems(row, { payments: [{ order: 'acme-site',
    paid: true }] })[0], /no order/);
  assert.match(payProblems(row, { ...mine, payments: [
    { order: 'acme-site', paid: false }] })[0], /not paid/);
  assert.equal(payProblems(row, { ownSite: true }).length, 1);
  assert.deepEqual(payProblems(row, { ownSite: true,
    standIn: { file: 'brief.md' } }), []);
  assert.deepEqual(payProblems(life['website-copy'], {}), []);
});

function flow(args, doc) {
  const r = spawnSync('node', [tool, ...args], { encoding: 'utf8',
    cwd: root, env: { ...process.env, SEO_GEO_VITALS: 'off' } });
  return (r.stdout + r.stderr).trim();
}

test('the flow tool refuses the build until paid, then records it', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'wiring-'));
  const order = path.join(tmp, 'order.json');
  const rec = path.join(tmp, 'rec.json');
  const site = writeSite(goodFiles(today()));
  const record = { role: 'web-developer', kind: 'make',
    buildDir: path.relative(tmp, site), origin: 'https://example.test' };
  fs.writeFileSync(rec, JSON.stringify(record));
  const signed = ['website-copy', 'website-visuals', 'website-design',
    'measurement-plan', 'website-brief', 'website-motion-choice'];
  const intake = path.join(tmp, 'intake.json');
  fs.writeFileSync(intake, JSON.stringify(signedIntake()));
  const brief = path.join(tmp, 'brief.md');
  fs.writeFileSync(brief, '# the lead\'s written brief');
  flow(['init', order, '--signed', signed.join(','), '--job', 'client',
    '--intake', intake]);
  addLive3d(order, site);
  assert.match(flow(['build', order, rec]),
    /REFUSED website-build: order o-1 is not paid/);
  receiveEvent(order, 'bolt-site');
  assert.match(flow(['build', order, rec]), /REFUSED website-build: order/,
    'another order paid does not release this build');
  receiveEvent(order);
  // 4tc: a build that fails an SEO and GEO gate is refused, and so is
  // a record that names no folder to check
  const bad = writeSite({ ...goodFiles(today()), 'robots.txt':
    'User-agent: *\nDisallow: /\n' });
  fs.writeFileSync(rec, JSON.stringify({ ...record,
    buildDir: path.relative(tmp, bad) }));
  assert.match(flow(['build', order, rec]),
    /REFUSED website-build: SEO and GEO gate robots-bots/);
  fs.writeFileSync(rec, JSON.stringify({ role: 'web-developer',
    kind: 'make' }));
  assert.match(flow(['build', order, rec]),
    /REFUSED website-build: the record names no buildDir/);
  fs.writeFileSync(rec, JSON.stringify(record));
  assert.match(flow(['build', order, rec]), /RECORDED website-build/);
  flow(['init', order, '--signed', signed.join(','), '--job',
    'agency-only', '--stand-in', brief, '--sector', 'consultancy']);
  addLive3d(order, site);
  assert.match(flow(['build', order, rec]), /RECORDED website-build/);
  fs.rmSync(order);
  // our own site without a recorded stand-in does not even open (4lm)
  assert.match(flow(['init', order, '--signed', signed.join(','), '--job',
    'agency-only']), /REFUSED no intake/);
});

// LEDGER 4lm: one walk of the whole order, in the chart's order, for
// both cases: the client's and our own site's. Each step is refused
// until the one before it is held, and the two cases differ exactly
// where the ledger says: the chat, the payment, the concept review and
// who chooses the motion.
const reachOf = (rows, id, seen = new Set()) => {
  for (const n of [...(rows[id]?.needs ?? []), ...(rows[id]?.needsWhen
    ?? [])]) {
    if (!seen.has(n.artifact)) {
      seen.add(n.artifact);
      reachOf(rows, n.artifact, seen);
    }
  }
  return seen;
};
const CHAIN = ['council-record', 'website-concept',
  'website-concept-pictures', 'website-visuals', 'website-design',
  'website-build', 'website-launch'];

/** The chain's problems: a step that does not need the one before. */
export function chainProblems(rows, chain) {
  return chain.slice(1).flatMap((id, i) => reachOf(rows, id)
    .has(chain[i]) ? [] : [`${id} does not need ${chain[i]}`]);
}

test('4lm: the whole order is walked in order, both cases', () => {
  assert.deepEqual(chainProblems(life, CHAIN), []);
  assert.ok(reachOf(life, 'website-launch').has('website-build'));
  const broken = structuredClone(life);
  broken['website-design'].needs = broken['website-design'].needs.filter(
    (n) => n.artifact !== 'website-visuals');
  assert.deepEqual(chainProblems(broken, CHAIN),
    ['website-design does not need website-visuals']);
  const row = life['website-build'];
  for (const [label, own] of [['client', false], ['our own site', true]]) {
    const job = own ? 'agency-only' : 'client';
    const mine = own ? { ownSite: true } : { orderId: 'o-1' };
    // 1 intake: the chat (client) or the recorded stand-in (own site)
    assert.ok(intakeProblems({ job, ...(own ? {} : { intake: 'none.json' }) })
      .length > 0, `${label}: no intake opens nothing`);
    // 5 pick, 6 motion: chosen by the client; on our own site the owner
    const choose = { motion: 'film', by: { role: own ? 'owner'
      : 'client' } };
    assert.deepEqual(motionChoiceProblems(choose, { job,
      picks: [{ pick: 'a' }] }), [], label);
    assert.ok(motionChoiceProblems({ ...choose, by: { role: own ? 'client'
      : 'owner' } }, { job, picks: [{ pick: 'a' }] }).length > 0, label);
    // 5dq: answered before payment, so with no pick yet
    assert.deepEqual(motionChoiceProblems(choose, { job }), [], label);
    // 7 payment gates the build; 8 build; our own site by its stand-in
    assert.ok(payProblems(row, { ...mine, payments: [] }).length > 0, label);
    const ok = own ? { ownSite: true, standIn: { file: 'b.md' } }
      : { orderId: 'o-1', payments: [{ order: 'o-1', paid: true }] };
    assert.deepEqual(payProblems(row, ok), [], label);
  }
});

test('5bb: a stored "static" is no choice: the client is asked again', () => {
  const old = { motion: { motion: 'static' } };
  assert.equal(motionOf(old), undefined);
  assert.equal(motionOf({ motion: { motion: 'film' } }), 'film');
  assert.match(motionChoiceProblems({ motion: 'static',
    by: { role: 'owner' } }, { picks: [1] })[0], /not live-3d, film/);
});
