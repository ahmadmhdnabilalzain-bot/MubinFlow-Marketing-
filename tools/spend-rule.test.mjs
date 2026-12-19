// am-21 (LEDGER 4qb): the owner's "no cap" rule is code: an order's
// spend rule sets the per-run cost limit; am-22: a business read made
// on an older client brief refuses the concept before any paid call;
// am-23: the design rules of the reviews, measured where the document
// states them; am-20: the owner's go is dated by the UAE day.
// Scripted sessions, nothing paid.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_LIMITS, estimateUsdOf, limitsOf, NO_COST_LIMIT, spendCommand,
} from './lib/spend-rule.mjs';
import { staleReadProblems } from './lib/read-brief.mjs';
import {
  arabicTypeProblems, contrastProblems, contrastRatio, designProblems,
} from './lib/make-concept-design.mjs';
import { conceptShared, DESIGN_NOTE } from './lib/make-concept.mjs';
import { goCommand, showCommand } from './lib/concept-show.mjs';
import { needsOf, refusals } from './visual-flow.mjs';
import {
  inOrder, openOrder, read, readText, says, workdir, write, writesRead,
} from './lib/make-testkit.mjs';
import { makerSession, scriptedAsk } from './lib/concept-testkit.mjs';
import {
  good, keptOf, make, prepare, run, versioned,
} from './lib/concept-flow-kit.mjs';
import { previewed } from './lib/preview-flowkit.mjs';

const quiet = async (fn) => {
  const out = [];
  const log = console.log;
  console.log = (...a) => out.push(a.join(' '));
  process.exitCode = 0;
  try { await fn(); } finally { console.log = log; }
  const code = process.exitCode;
  process.exitCode = 0;
  return { out: out.join('\n'), code };
};
const order = () => {
  const w = workdir('spend');
  process.env.MF_JOBS_ROOT = w.jobs;
  return { ...w, file: openOrder(w.dir, {}, { job: 'agency-only' }) };
};
const NAME = { 'name-ar': 'مخبز الصباح' };

test('am-21: no rule keeps the default, a number sets it, none lifts it',
  () => {
    assert.deepEqual(limitsOf({}), DEFAULT_LIMITS);
    assert.equal(limitsOf({ spend: { cap: 3 } }).maxCostMicros, 3_000_000);
    const none = limitsOf({ spend: { cap: 'none' } });
    assert.equal(none.maxCostMicros, NO_COST_LIMIT);
    assert.equal(none.maxTurns, DEFAULT_LIMITS.maxTurns);
    assert.equal(none.maxSeconds, DEFAULT_LIMITS.maxSeconds);
    assert.equal(estimateUsdOf(none), 6, 'default, as an estimate only');
    assert.equal(estimateUsdOf(limitsOf({ spend: { cap: 3 } })), 3);
  });

test('am-21: the spend command records the rule and logs it', async () => {
  const w = order();
  const deps = { read, write };
  const r = await quiet(() => spendCommand(w.file, { 'no-cap': true,
    by: 'Owner', said: 'No cap until the order is finished.' }, deps));
  assert.equal(r.code, 0, r.out);
  const { spend } = read(w.file);
  assert.equal(spend.cap, 'none');
  assert.equal(spend.until, 'order-finished');
  assert.equal(spend.by, 'Owner');
  assert.equal(spend.said, 'No cap until the order is finished.');
  assert.match(spend.date, /^\d{4}-\d{2}-\d{2}$/);
  const logs = fs.readdirSync(`${w.file}.store`, { recursive: true })
    .map((f) => path.join(`${w.file}.store`, f))
    .filter((f) => fs.statSync(f).isFile());
  assert.ok(logs.some((f) => fs.readFileSync(f, 'utf8')
    .includes('spend-rule')), 'the job history holds the event');
  const n = await quiet(() => spendCommand(w.file, { cap: '12', by: 'O',
    said: 'Twelve dollars.' }, deps));
  assert.equal(n.code, 0, n.out);
  assert.equal(read(w.file).spend.cap, 12);
});

test('am-21: the spend command refuses a half-given rule', async () => {
  const w = order();
  const deps = { read, write };
  for (const o of [{ by: 'O', said: 's' }, { 'no-cap': true, cap: '3',
    by: 'O', said: 's' }, { cap: '0', by: 'O', said: 's' },
  { 'no-cap': true, said: 's' }, { 'no-cap': true, by: 'O' }]) {
    const r = await quiet(() => spendCommand(w.file, o, deps));
    assert.equal(r.code, 1, JSON.stringify(o));
    assert.equal(read(w.file).spend, undefined);
  }
});

/** The limits the model session of each `make business-read` run saw. */
async function limitsSeen(rule) {
  const w = order();
  if (rule) write(w.file, { ...read(w.file), spend: rule });
  const seen = [];
  const cap = (s) => ({ run: (r) => {
    seen.push(r.limits);
    return s.run(r);
  } });
  const r = await run('make', w.file, 'business-read', { 'job-number':
    w.job, ...NAME }, { session: inOrder(cap(writesRead(readText())),
    cap(says('VERDICT: approved\nGrounded.'))) });
  assert.equal(r.code, 0, r.out);
  return seen;
}

test('am-21: a no-cap order runs its agents with no cost limit',
  async () => {
    const seen = await limitsSeen({ cap: 'none', until: 'order-finished' });
    assert.ok(seen.length >= 2);
    for (const l of seen) {
      assert.equal(l.maxCostMicros, NO_COST_LIMIT);
      assert.equal(l.maxTurns, 60);
    }
  });

test('am-21: a numbered cap and the default apply to a run', async () => {
  for (const l of await limitsSeen({ cap: 9, until: 'order-finished' })) {
    assert.equal(l.maxCostMicros, 9_000_000);
  }
  for (const l of await limitsSeen()) {
    assert.equal(l.maxCostMicros, 6_000_000);
  }
});

const READ = { file: 'r.md', version: 1, writtenBy: 'a', signedBy: 'b' };

test('am-22: a read made on an older brief, or on none, is stale', () => {
  const w = order();
  const base = read(w.file);
  assert.equal(base.intake.kind, 'chat');
  const at = (briefVersion) => ({ ...base, businessRead: { ...READ,
    ...(briefVersion === undefined ? {} : { briefVersion }) } });
  const old = staleReadProblems(at(1), 'o.json');
  assert.match(old[0], /brief v1; the signed client brief is v2/);
  assert.match(old[0], /make o\.json business-read/);
  assert.match(staleReadProblems(at())[0], /no recorded client brief version/);
  assert.deepEqual(staleReadProblems(at(2)), []);
  assert.deepEqual(staleReadProblems(at(3)), []);
});

function signedAt(w, intakeAt, signs) {
  const base = read(w.file);
  const f = path.resolve(base.intake.file);
  write(f, { ...JSON.parse(fs.readFileSync(f, 'utf8')),
    signedAt: intakeAt });
  const dir = path.join(`${path.resolve(w.file)}.store`, 'store');
  fs.mkdirSync(dir, { recursive: true });
  const line = (at) => JSON.stringify({ n: 1, ops: [{ op: 'create',
    args: ['job-history', { at, kind: 'sign-off', step: 'business-read',
      client: base.client, jobNumber: 'J', seq: 2, by: {}, what: 'x' }] }] });
  fs.writeFileSync(path.join(dir, `${base.client}.jsonl`),
    signs.map(line).map((l) => `${l}\n`).join(''));
  return { ...base, businessRead: { ...READ } };
}

test('am-24: a read with no brief version is judged by its sign-off '
  + 'time against the intake\'s signed time', () => {
  const w = order();
  const at = '2026-12-18T07:34:00.000Z';
  const after = signedAt(w, at, ['2026-12-18T11:34:00.000Z']);
  assert.deepEqual(staleReadProblems(after, w.file), []);
  const before = signedAt(w, at, ['2026-12-18T06:00:00.000Z']);
  assert.match(staleReadProblems(before, w.file)[0],
    /no recorded client brief version/);
  const none = signedAt(w, at, []);
  assert.match(staleReadProblems(none, w.file)[0], /make-read-stale/);
  const old = signedAt(w, at, ['2026-12-18T11:34:00.000Z']);
  old.businessRead.briefVersion = 1;
  assert.match(staleReadProblems(old, w.file)[0],
    /brief v1; the signed client brief is v2/);
});

test('am-22: the read records the brief it read; a stale one refuses '
  + 'the concept before any paid call', async () => {
  const w = order();
  const made = await run('make', w.file, 'business-read', { 'job-number':
    w.job, ...NAME }, { session: inOrder(writesRead(readText()),
    says('VERDICT: approved\nGrounded.')) });
  assert.equal(made.code, 0, made.out);
  assert.equal(read(w.file).businessRead.briefVersion, 2);
  const o = read(w.file);
  o.businessRead.briefVersion = 1;
  write(w.file, o);
  let paid = 0;
  const never = { run: () => { paid += 1; throw new Error('paid'); } };
  const r = await run('make', w.file, 'website-concept', { 'job-number':
    w.job, ...NAME }, { session: never, ask: () => { paid += 1; } });
  assert.equal(r.code, 1);
  assert.match(r.out, /make-read-stale: .*client brief v1.*is v2/);
  assert.equal(paid, 0);
});

const GOOD = { id: 'c1', lookAndFeel: 'Text #10151C on #FFFFFF, calm.',
  type: { families: 'Inter, Cairo', scale: 'Latin 1.1 line height. '
    + 'Arabic display line height 1.3, tracking 0.' },
  heroTreatment: 'One action.', pagePicture: { prompt: 'Page.' } };

test('am-23: a good concept passes every design gate; a bad one fails',
  () => {
    assert.deepEqual(designProblems([GOOD]), []);
    assert.ok(contrastRatio('000000', 'FFFFFF') > 20.9);
    const low = { ...GOOD, lookAndFeel: 'Text #C9A227 on #FFFFFF.' };
    assert.match(designProblems([low])[0], /below WCAG AA/);
    const tight = { ...GOOD, type: { families: 'x', scale: 'Arabic '
      + 'display line height 1.1.' } };
    assert.match(designProblems([tight])[0], /Arabic line height 1.1/);
    const track = { ...GOOD, type: { families: 'x', scale: 'Arabic '
      + 'display tracking -0.02em.' } };
    assert.match(designProblems([track])[0], /negative tracking/);
    assert.deepEqual(contrastProblems('#FFFFFF on #10151C', 'c'), []);
    assert.deepEqual(arabicTypeProblems('Latin line height 1.0', 'c'), []);
  });

test('am-23: the maker is told the design rules for every client', () => {
  const t = conceptShared([], 0, {}, {}, 'none');
  for (const w of [/every layout row down to the footer/,
    /never asks the image model to draw an interface/,
    /Live · <product>/, /WCAG AA/, /at least 1\.2/, /Latin and Arabic/]) {
    assert.match(t, w);
  }
  assert.ok(DESIGN_NOTE.length > 100);
});

test('am-20: the owner\'s go at 20:04 UTC on 18 Dec is dated 19 Dec',
  async () => {
    const w = await prepare('go-uae');
    const made = await make(w, {}, inOrder(makerSession(versioned(good(w,
      await keptOf())))), scriptedAsk().ask);
    assert.equal(made.code, 0, made.out);
    assert.equal((await previewed(w)).code, 0);
    const deps = { read, write, needsOf, refusals,
      now: Date.parse('2026-12-18T20:04:00Z') };
    await quiet(() => showCommand(w.file, deps));
    const r = await quiet(() => goCommand(w.file, { by: 'Ahmad',
      said: 'Go ahead.' }, deps));
    assert.equal(r.code, 0, r.out);
    const o = read(w.file);
    const doc = read(o.records.at(-1).files[0]);
    assert.equal(doc.body.conceptReview.ownerGo.date, '2026-12-19');
  });
