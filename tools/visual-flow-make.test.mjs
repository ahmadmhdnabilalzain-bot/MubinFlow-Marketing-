// `make` and `signoff` of the website flow (LEDGER 4lc, 4jz, 4lm): the
// agents make the products a file order needs before its council, and
// only the client's typed word signs the brief. The model sessions are
// scripted and act through the real tool host and the real product
// store (nothing paid); the live run is filed under lab/w-flow-make.
import test from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { makeDispatch } from './lib/visual-flow-make.mjs';
import { orderTalkProblems } from './lib/talk-gate.mjs';
import { jobDir, readUsage } from './lib/usage.mjs';
import { councilCommand } from './lib/visual-flow-council.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import {
  arabicKept, artifactProblems, makeProblems, nameProblems,
  readShapeProblems, signoffProblems, verdictOf,
} from './lib/make-rules.mjs';
import {
  assessInput, briefInput, inOrder, openOrder, read, readText, says,
  signs, submits, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import { ownSeat } from './lib/own-seat-testkit.mjs';

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname),
  '..');
const agents = read(path.join(root, 'org', 'org.json')).agents
  .map((a) => a.id);
const NAME = { 'name-ar': 'مخبز الصباح' };

/** Runs a command; what it printed and its exit code. */
async function run(cmd, file, artifact, opts, session) {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try {
    await makeDispatch(cmd, file, artifact, opts, { read, write, needsOf,
      agents, root, session: session ?? { run: async () => {
        throw new Error('no model session is scripted for this run'); } } });
  } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
}

/** An order with its business read made and signed. */
async function withRead(name, change) {
  const w = workdir(name);
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir, change);
  const o = { 'job-number': w.job, ...NAME };
  const r = await run('make', file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
  assert.equal(r.code, 0, r.out);
  return { ...w, file, o };
}

test('the rules: an artifact the command does not make is refused '
  + 'with a coded reason naming it', () => {
  const order = read(openOrder(workdir('rules').dir));
  assert.match(artifactProblems('no-such-artifact', undefined).join(),
    /^make-unknown: no-such-artifact /);
  for (const a of ['council-record', 'website-build']) {
    const row = needsOf(a, order).row;
    assert.match(artifactProblems(a, row).join(),
      new RegExp(`^make-unsupported: ${a} `));
  }
  assert.deepEqual(artifactProblems('business-read', undefined), []);
  for (const a of ['client-brief', 'assessment-website',
    'website-concept']) {
    assert.deepEqual(artifactProblems(a, needsOf(a, order).row), []);
  }
});

test('the rules: a business read has five statements, a verdict is '
  + 'the first line, the client signs by the typed word only', () => {
  assert.match(readShapeProblems(readText(3), ['S1', 'S2', 'S3'])
    .join(), /3 statements; the council needs 5/);
  assert.deepEqual(readShapeProblems(readText(), [1, 2, 3, 4, 5]), []);
  assert.equal(verdictOf('VERDICT: approved\nok'), 'approved');
  assert.equal(verdictOf('Fine. VERDICT: approved'), null);
  const o = { awaiting: [{ artifact: 'client-brief' }], signed: [] };
  const ctx = { isWord: (w) => w === 'Confirmed', agents, ownSite: false };
  assert.deepEqual(signoffProblems(o, 'client-brief', 'Confirmed',
    undefined, ctx), []);
  assert.match(signoffProblems(o, 'client-brief', undefined, undefined,
    ctx).join(), /signoff-no-word/);
  assert.match(signoffProblems(o, 'client-brief', 'Yes', undefined, ctx)
    .join(), /signoff-wrong-word/);
  assert.match(signoffProblems(o, 'client-brief', 'Confirmed',
    'account-manager', ctx).join(), /signoff-self-signed/);
  assert.match(signoffProblems(o, 'client-brief', 'Confirmed', 'owner',
    ctx).join(), /signoff-self-signed/);
  assert.match(signoffProblems({ ...o, awaiting: [] }, 'client-brief',
    'Confirmed', undefined, ctx).join(), /signoff-not-awaiting/);
});

test('make is refused for an unknown artifact and for one it does '
  + 'not make; nothing is written', async () => {
  const w = workdir('unknown');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const before = fs.readFileSync(file, 'utf8');
  const o = { 'job-number': w.job, ...NAME };
  const a = await run('make', file, 'no-such-artifact', o);
  assert.equal(a.code, 1);
  assert.match(a.out, /REFUSED make-unknown: no-such-artifact/);
  const b = await run('make', file, 'council-record', o);
  assert.equal(b.code, 1);
  assert.match(b.out, /REFUSED make-unsupported: council-record/);
  assert.equal(fs.readFileSync(file, 'utf8'), before);
});

test('a model call needs the order\'s job number and folder; the '
  + 'Arabic name is given, not guessed', async () => {
  const w = workdir('nojob');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const a = await run('make', file, 'business-read', NAME);
  assert.match(a.out, /make-no-job: /);
  const b = await run('make', file, 'business-read',
    { 'job-number': 'C-0042-J001', ...NAME });
  assert.match(b.out, /make-no-job-folder: /);
  const c = await run('make', file, 'business-read',
    { 'job-number': w.job });
  assert.match(c.out, /make-no-name: /);
});

test('the business read is not made again once the council has run '
  + 'on it (am-7: before that it can be)', async () => {
  const w = await withRead('readonce');
  const order = read(w.file);
  assert.equal(order.businessRead.writtenBy, 'marketing-strategist');
  assert.equal(order.businessRead.signedBy, 'account-manager');
  assert.match(fs.readFileSync(order.businessRead.file, 'utf8'), /^S1 /m);
  write(w.file, { ...order, records: [{ artifact: 'council-record',
    role: 'creative-director', kind: 'make' }] });
  const again = await run('make', w.file, 'business-read', w.o);
  assert.equal(again.code, 1);
  assert.match(again.out, /REFUSED make-read-exists: .*council has run/);
});

test('each agent call is metered under the order\'s job number and '
  + 'the order', async () => {
  const w = await withRead('usage');
  const lines = readUsage(jobDir(w.jobs, w.job));
  assert.deepEqual(lines.map((l) => `${l.step}:${l.role}`),
    ['business-read:marketing-strategist',
      'business-read-review:account-manager']);
  for (const l of lines) {
    assert.equal(l.job, w.job);
    assert.equal(l.order, 'demo-bakery-site');
    assert.equal(l.provider, 'anthropic');
    assert.equal(l.outcome, 'ok');
    assert.equal(l.costUsd, 0.0042);
  }
});

test('a read the account manager returns, or one that is too short, '
  + 'is not filed', async () => {
  const w = workdir('readbad');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const o = { 'job-number': w.job, ...NAME };
  const short = await run('make', file, 'business-read', o,
    inOrder(writesRead(readText(2)), writesRead(readText(2))));
  assert.match(short.out, /make-read-shape: 2 statements/);
  const no = () => [writesRead(readText()),
    says('VERDICT: changes-asked\nGuessed.')];
  const back = await run('make', file, 'business-read', o, inOrder(
    ...no(), ...no(), ...no()));
  assert.match(back.out, /make-read-returned: account-manager/);
  assert.equal(read(file).businessRead, undefined);
});

test('no client work without a signed business read', async () => {
  const w = workdir('noread');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const r = await run('make', file, 'client-brief',
    { 'job-number': w.job, ...NAME });
  assert.equal(r.code, 1);
  assert.match(r.out, /make-no-read: client-brief: no business read/);
});

test('the brief waits for the client: the typed word signs, nothing '
  + 'else, and the assessment waits for the signed brief', async () => {
  const w = await withRead('brief', { scenario: 'upgrade',
    websiteStudy: { url: 'https://example.com/', logoFound: 'yes' },
    review: { enough: true, gaps: [], by: 'account-manager',
      briefVersion: 1, scenario: 'upgrade', at: '2026-12-16T09:00:00Z' } });
  const early = await run('make', w.file, 'assessment-website', w.o);
  assert.match(early.out, /make-needs: assessment-website: client-brief /);
  const b = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(briefInput(read(w.file))),
    signs('demo-bakery', 'client-brief')));
  assert.equal(b.code, 0, b.out);
  let order = read(w.file);
  assert.deepEqual(order.awaiting.map((a) => a.artifact), ['client-brief']);
  assert.ok(!order.signed.includes('client-brief'), 'not self-signed');
  assert.deepEqual(order.records.filter((r) => r.artifact === 'client-brief')
    .map((r) => `${r.kind}:${r.role}`),
  ['make:client-onboarding', 'sign-off:account-manager']);
  const none = await run('signoff', w.file, 'client-brief', {
    ...ownSeat(w.file) });
  assert.match(none.out, /REFUSED signoff-no-word: /);
  const wrong = await run('signoff', w.file, 'client-brief',
    { ...ownSeat(w.file), typed: 'Looks fine' });
  assert.match(wrong.out, /REFUSED signoff-wrong-word: /);
  const by = await run('signoff', w.file, 'client-brief',
    { ...ownSeat(w.file), typed: 'Confirmed', by: 'account-manager' });
  assert.match(by.out, /REFUSED signoff-self-signed: /);
  assert.ok(!read(w.file).signed.includes('client-brief'));
  const ok = await run('signoff', w.file, 'client-brief',
    {
      ...ownSeat(w.file), typed: 'Confirmed',
      said: 'Asked "Sign?": "brief confirmed"' });
  assert.equal(ok.code, 0, ok.out);
  order = read(w.file);
  assert.match(order.records.findLast((r) => r.artifact === 'client-brief')
    .said, /brief confirmed/);
  assert.ok(order.signed.includes('client-brief'));
  assert.deepEqual(order.awaiting, []);
  const doc = read(path.join(w.dir, 'docs', 'client-brief.json'));
  assert.equal(doc.envelope.clientApproval.role, 'client');
  assert.match(doc.envelope.clientApproval.proof, /Confirmed/);
  const again = await run('signoff', w.file, 'client-brief',
    { ...ownSeat(w.file), typed: 'Confirmed' });
  assert.match(again.out, /signoff-signed: /);
  const a = await run('make', w.file, 'assessment-website', w.o, inOrder(
    submits(assessInput(read(w.file))),
    signs('demo-bakery', 'assessment-website')));
  assert.equal(a.code, 0, a.out);
  assert.ok(read(w.file).signed.includes('assessment-website'));
  assert.ok(fs.existsSync(path.join(w.dir, 'docs',
    'assessment-website.json')));
  const usage = read(path.join(w.dir, 'order.json')).businessRead;
  assert.ok(usage.costUsd >= 0);
});

test('the Arabic confirming word signs, as the intake\'s own confirm '
  + 'takes it', async () => {
  const w = await withRead('arabic');
  const b = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(briefInput(read(w.file))),
    signs('demo-bakery', 'client-brief')));
  assert.equal(b.code, 0, b.out);
  const ok = await run('signoff', w.file, 'client-brief',
    { ...ownSeat(w.file), typed: 'تم التأكيد' });
  assert.equal(ok.code, 0, ok.out);
});

test('council --preflight passes once the three are made and signed, '
  + 'and refuses when any is missing', async () => {
  const w = await withRead('preflight', { scenario: 'upgrade',
    websiteStudy: { url: 'https://example.com/', logoFound: 'yes' },
    review: { enough: true, gaps: [], by: 'account-manager',
      briefVersion: 1, scenario: 'upgrade', at: '2026-12-16T09:00:00Z' } });
  const pre = async () => {
    const out = [];
    const log = console.log;
    console.log = (...a) => out.push(a.join(' '));
    try {
      await councilCommand(w.file, { 'job-number': w.job, preflight: true },
        { read, write, needsOf, refusals });
    } finally { console.log = log; }
    process.exitCode = 0;
    return out.join('\n');
  };
  const missing = await pre();
  assert.match(missing, /client-brief is not signed off/);
  assert.match(missing, /assessment-website is not signed off/);
  await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(briefInput(read(w.file))),
    signs('demo-bakery', 'client-brief')));
  const waiting = await pre();
  assert.match(waiting, /client-brief is not signed off/);
  await run('signoff', w.file, 'client-brief', {
    ...ownSeat(w.file), typed: 'Confirmed' });
  await run('make', w.file, 'assessment-website', w.o, inOrder(
    submits(assessInput(read(w.file))),
    signs('demo-bakery', 'assessment-website')));
  const made = await pre();
  assert.doesNotMatch(made, /not signed off/);
  assert.doesNotMatch(made, /no business read/);
  assert.match(made, /WORST CASE/);
});

test('preflight refuses an order whose business read was never made',
  async () => {
    const w = workdir('pfnoread');
    process.env.MF_JOBS_ROOT = w.jobs;
    const file = openOrder(w.dir);
    const out = [];
    const log = console.log;
    console.log = (...a) => out.push(a.join(' '));
    try {
      await councilCommand(file, { 'job-number': w.job, preflight: true },
        { read, write, needsOf, refusals });
    } finally { console.log = log; }
    process.exitCode = 0;
    assert.match(out.join('\n'), /no business read/);
  });

test('a trial may run the agents on one named Claude model, and no '
  + 'other vendor', async () => {
  const w = workdir('model');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const seen = [];
  const spy = inOrder(...[writesRead(readText()),
    says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')].map((s) => ({ run: (r) => {
    seen.push(r.model); return s.run(r); } })));
  const o = { 'job-number': w.job, ...NAME };
  const bad = await run('make', file, 'business-read',
    { ...o, model: 'gemini-4-carbon' }, spy);
  assert.match(bad.out, /REFUSED make-model: "gemini-4-carbon"/);
  const ok = await run('make', file, 'business-read',
    { ...o, model: 'claude-sonnet-5-6' }, spy);
  assert.equal(ok.code, 0, ok.out);
  assert.deepEqual(seen, ['claude-sonnet-5-6', 'claude-sonnet-5-6']);
});

const fixed = (point) => ({ point, done: 'Put the open item right.' });

test('a document the signer returns is revised by its maker and '
  + 'signed again; the records say so', async () => {
  const w = await withRead('returned');
  const order = read(w.file);
  const b = await run('make', w.file, 'client-brief', { ...w.o,
    model: 'claude-sonnet-5-6' }, inOrder(
    submits(briefInput(order)),
    signs('demo-bakery', 'client-brief', 'return'),
    submits(briefInput(order, 'for-review', 2, [fixed('s1-1')])),
    signs('demo-bakery', 'client-brief', 'pass', 2),
    says('{"settled":true,"words":"my points are met"}')));
  assert.equal(b.code, 0, b.out);
  const recs = read(w.file).records.filter((r) =>
    r.artifact === 'client-brief');
  assert.deepEqual(recs.map((r) => `${r.kind}:${r.verdict ?? ''}`),
    ['make:', 'sign-off:changes-asked', 'make:', 'sign-off:approved']);
  assert.deepEqual(recs.map((r) => r.round), [1, 1, 2, 2]);
  assert.deepEqual([...new Set(recs.map((r) => r.model))],
    ['claude-sonnet-5-6'], 'the record names the model that answered');
  assert.equal(read(path.join(w.dir, 'docs', 'client-brief.json'))
    .envelope.version, 2);
});

const returnsTo = (order, n) => {
  const steps = [];
  for (let v = 1; v <= n; v += 1) {
    steps.push(submits(briefInput(order, 'for-review', v,
      v > 1 ? [fixed(`s${v - 1}-1`)] : [])),
    signs('demo-bakery', 'client-brief', 'return', v,
      v > 1 ? [`s${v - 1}-1`] : []));
  }
  return steps;
};

test('4rd: after three returns the seat above signs; no person is asked',
  async () => {
    const w = await withRead('escalate');
    const order = read(w.file);
    const steps = [...returnsTo(order, 3),
      submits(briefInput(order, 'for-review', 4, [fixed('s3-1')])),
      signs('demo-bakery', 'client-brief', 'pass', 4, ['s3-1']),
      // the seat above signed: the signer who returned it confirms
      says('{"settled":true,"words":"my points are met"}')];
    const b = await run('make', w.file, 'client-brief', w.o,
      inOrder(...steps));
    assert.equal(b.code, 0, b.out);
    const o = read(w.file);
    const recs = o.records.filter((r) => r.artifact === 'client-brief'
      && r.kind === 'sign-off');
    assert.deepEqual(recs.map((r) => `${r.role}:${r.verdict}`), [
      'account-manager:changes-asked', 'account-manager:changes-asked',
      'account-manager:changes-asked', 'managing-director:approved']);
    assert.ok(recs.every((r) => r.decidedBy === r.role));
    assert.deepEqual(o.approvals.map((e) => e.kind === 'escalation'
      ? `escalation ${e.from}>${e.to}` : `${e.kind} ${e.seat}`),
    ['escalation account-manager>managing-director',
      'approval managing-director']);
    const talk = recs.at(-1).talks[0];
    assert.equal(talk.state, 'confirmed');
    assert.equal(talk.turns.at(-1).by, 'account-manager');
  });

const NO = ruled('It is not used.', false);
const YES = ruled('It goes on as it is.');

test('at the limit a ruling that stands is had, and the ruler reads one '
  + 'more version', async () => {
  const w = await withRead('limit-stands');
  const order = read(w.file);
  const steps = [...returnsTo(order, 3),
    submits(briefInput(order, 'for-review', 4, [fixed('s3-1')])),
    signs('demo-bakery', 'client-brief', 'return', 4),
    says(YES), says(had('I have it.')), says(had('Had.')),
    // the last seat's own talk: the ruler is its asker, so one side has it
    says(YES), says(had('Had.')),
    submits(briefInput(order, 'for-review', 5,
      [fixed('s3-1'), fixed('s4-1')])),
    signs('demo-bakery', 'client-brief', 'pass', 5, ['s3-1', 's4-1'])];
  const b = await run('make', w.file, 'client-brief', w.o,
    inOrder(...steps));
  assert.equal(b.code, 0, b.out);
  const signed = read(w.file).records.filter((r) =>
    r.artifact === 'client-brief' && r.kind === 'sign-off').at(-1);
  assert.deepEqual([signed.role, signed.verdict],
    ['managing-director', 'approved']);
});

test('4rd: the final seat returning it holds the document, filed with '
  + 'no record and no person asked', async () => {
  const w = await withRead('limit');
  const order = read(w.file);
  const steps = [...returnsTo(order, 3),
    submits(briefInput(order, 'for-review', 4, [fixed('s3-1')])),
    signs('demo-bakery', 'client-brief', 'return', 4),
    // no run is left: each open talk goes up, is ruled and is had
    says(NO), says(had('I have it.')), says(had('Had.')),
    says(NO), says(had('I have it.')), says(had('Had.'))];
  const b = await run('make', w.file, 'client-brief', w.o,
    inOrder(...steps));
  assert.equal(b.code, 1);
  assert.match(b.out, /make-held: managing-director ruled client-brief/);
  assert.doesNotMatch(b.out, /a person decides/);
  assert.deepEqual(read(w.file).records.filter((r) =>
    r.artifact === 'client-brief'), []);
  assert.deepEqual(orderTalkProblems(read(w.file)), []);
});

test('an order stopped from outside keeps the sign-off talk open on the '
  + 'order, and cannot close', async () => {
  const w = await withRead('stopped');
  const order = read(w.file);
  // the maker's mending run is never answered
  const b = await run('make', w.file, 'client-brief', w.o, inOrder(
    submits(briefInput(order)),
    signs('demo-bakery', 'client-brief', 'return')));
  assert.equal(b.code, 1);
  assert.match(orderTalkProblems(read(w.file)).join(),
    /client-brief\/sign-off\/account-manager: .* not confirmed/);
});

test('a brand is not translated (LEDGER 4pu): the Arabic name is in '
  + 'Arabic script or exactly the English name, kept and recorded', () => {
  const o = { client: 'demo', names: { en: 'Rasid' } };
  assert.deepEqual(nameProblems(o, { 'name-ar': 'راصد' }), []);
  assert.deepEqual(nameProblems(o, { 'name-ar': 'Rasid' }), []);
  for (const bad of ['Rasid Pay', 'rasid', undefined]) {
    assert.match(nameProblems(o, { 'name-ar': bad }).join(),
      /make-no-name: .*Arabic script.*exactly as written/);
  }
  assert.equal(arabicKept({ en: 'Rasid', ar: 'Rasid' }), true);
  assert.equal(arabicKept({ en: 'Rasid', ar: 'راصد' }), false);
});

test('a kept Latin name passes the real store and is recorded as '
  + 'kept; any other Latin name is refused', async () => {
  const w = workdir('kept');
  process.env.MF_JOBS_ROOT = w.jobs;
  const file = openOrder(w.dir);
  const bad = await run('make', file, 'business-read', { 'name-en':
    'Rasid', 'name-ar': 'Rasid Pay', 'job-number': w.job });
  assert.match(bad.out, /make-no-name: /);
  const o = { 'job-number': w.job, 'name-en': 'Rasid',
    'name-ar': 'Rasid' };
  const r = await run('make', file, 'business-read', o, inOrder(
    writesRead(readText()), says('VERDICT: approved\nSCORE: 95/100\n'
      + 'Grounded.')));
  assert.equal(r.code, 0, r.out);
  assert.deepEqual(read(file).names,
    { en: 'Rasid', ar: 'Rasid', arKept: true });
});
