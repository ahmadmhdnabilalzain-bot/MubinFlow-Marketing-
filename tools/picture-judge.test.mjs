// The creative director's judge of a picture step (LEDGER 4ld, 4kp):
// refused under the owner's judging hold (4oj), signed only after an
// approved review of that same version, never by the client. The hold
// read here is a test file (MF_JUDGING_HOLD_FILE), held or lifted by
// each test, so the suite says the same whatever the owner's file
// says; verdicts are stand-ins at function level.
import { withBasis } from './lib/judge-basis-testkit.mjs';
import './lib/gate-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { reviewTalk } from './lib/picture-talk.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingHeld } from './lib/judging-hold.mjs';
<<<<<<< HEAD
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { marketingMemoryStore }
  from '../packages/marketing/src/marketing/memory/store.ts';
import { carried, holdRun }
  from '../packages/worker-service/src/order-held.ts';
||||||| merged common ancestors
=======
import { pointsFor } from './lib/judge-basis.mjs';
import { judgeText } from './lib/ui-bans.mjs';
>>>>>>> origin/claude/w-fourth-join
import {
  approvedFor, heldWhy, judgeStep, reviewOf, signRecord, versionOf,
  withApproval,
} from './lib/picture-judge.mjs';
import { approvalProblems, selfSignProblems } from './lib/step-loop.mjs';
import { needsOf, refusals } from './visual-flow.mjs';

const STEP = 'website-visuals';
const holdFile = (hold) => {
  const at = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'hold-')),
    'hold.json');
  fs.writeFileSync(at, JSON.stringify(hold));
  return at;
};
const HELD = holdFile({ held: true, needs: ['4og'] });
const LIFTED = holdFile({ held: false, needs: [] });
process.env.MF_JUDGING_HOLD_FILE = HELD;
// an empty judged-run list, named so that the list is asked (4wq)
process.env.MF_JUDGED_RUNS_FILE = holdFile({ runs: [] });
function order() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'judge-'));
  const png = path.join(dir, 'a.png');
  fs.writeFileSync(png, 'one');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, orderFileVersion: 1 };
  const o = withBasis(dir, { client: 'c', orderVersion: 1, records: [made],
    signed: ['website-concept', 'website-concept-pictures'] });
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(o));
  return { file, o, made, png };
}

test('under the hold: it waits, asks no model and signs nothing',
  async () => {
    assert.equal(judgingHeld(), true);
    const { file } = order();
    let asked = 0;
    const flow = { main: async () => { throw new Error('not reached'); } };
    const r = await judgeStep({ file, step: STEP, flow,
      deps: { ask: async () => { asked++; } } });
    assert.equal(r.ok, false);
    assert.equal(r.code, 'not-connected');
    assert.match(r.message, /website-visuals: waits .*held by the owner/);
    assert.equal(asked, 0);
    assert.equal(JSON.parse(fs.readFileSync(file)).signed.includes(STEP),
      false);
  });

test('lifted, the judging hold is no longer a reason to wait', async () => {
  process.env.MF_JUDGING_HOLD_FILE = LIFTED;
  try {
    assert.equal(judgingHeld(), false);
    const { file } = order();
    const r = await judgeStep({ file, step: STEP, flow: {}, deps: {} });
    assert.equal(r.ok, false);
    assert.doesNotMatch(r.message, /4oj/);
  } finally { process.env.MF_JUDGING_HOLD_FILE = HELD; }
});

test('a signed step is left as it is', async () => {
  const { file, o } = order();
  fs.writeFileSync(file, JSON.stringify({ ...o,
    signed: [...o.signed, STEP] }));
  assert.deepEqual(await judgeStep({ file, step: STEP }), { ok: true });
});

test('only an approved review of the same version counts', () => {
  const { made, png } = order();
  const v = versionOf(made);
  const review = `VERDICT: approved\nVersion: ${v}\n`;
  assert.equal(approvedFor(review, v), true);
  assert.equal(approvedFor(`VERDICT: changes-asked\nVersion: ${v}\n`, v),
    false);
  assert.equal(approvedFor('VERDICT: approved\n', v), false);
  fs.writeFileSync(png, 'two');
  assert.equal(approvedFor(review, versionOf(made)), false);
});

test('the signature is the director\'s: never the maker or the client',
  () => {
    const { o, made } = order();
    const rec = signRecord(o, made, { model: 'claude-opus-4-1',
      reviewFile: '/nowhere' });
    assert.equal(rec.role, 'creative-director');
    assert.equal(rec.kind, 'sign-off');
    assert.equal(rec.typed, undefined);
    assert.equal(rec.reviewFile, '/nowhere');
    assert.deepEqual(approvalProblems(rec), []);
    assert.deepEqual(selfSignProblems(rec, 'generation-specialist'), []);
    const { needs, producer, row } = needsOf(STEP, o);
    // the flow refuses a signature with no approval filed, and takes
    // the judge's: the trail is filed with it
    const by = (x) => refusals(x, rec, undefined, needs, producer, row)
      .filter((w) => /approv|does not sign/.test(w));
    assert.match(by(o).join(), /no approval by creative-director/);
    assert.deepEqual(by(withApproval(o, STEP, '2026-12-22')), []);
  });

test('the review hold (4ua) holds the judge as the judging hold does',
  () => {
    const on = { reviewHold: { held: true } };
    const off = { reviewHold: { held: false } };
    assert.match(heldWhy(false, on), /review step is held .*4ua/);
    assert.match(heldWhy(true, off), /judging is held .*4oj/);
    assert.match(heldWhy(true, on), /4oj.*4ua/);
    assert.equal(heldWhy(false, off), null);
  });

test('the seat is asked for a review, with the signed concept', async () => {
  const { file, o, made } = order();
  const doc = path.join(path.dirname(file), 'concept.json');
  fs.writeFileSync(doc, JSON.stringify({ body: { landingConcepts: [
    { id: 'c-1', name: 'Quiet harbour' }] } }));
  o.records.push({ artifact: 'website-concept', files: [doc] });
  fs.mkdirSync(path.join(path.dirname(file), 'docs'));
  let asked;
  const ask = async (a) => {
    asked = a;
    return { text: 'VERDICT: changes-asked', model: 'claude-opus-5-6' };
  };
  await reviewOf(o, STEP, made, file, { jobNumber: 'J-1', deps: { ask } });
  assert.equal(asked.step, 'review');
  assert.match(asked.task, /Quiet harbour/);
  // all it judges by is in the task itself (5dt)
  assert.match(asked.task, /brief in the client's own words/);
  for (const p of pointsFor(made.files)) assert.ok(asked.task.includes(p), p);
  assert.ok(asked.task.includes(judgeText(['picture'])));
  assert.doesNotMatch(asked.task, /creative bar/);
  // an answer without the version line is not paid for a second time
  asked = null;
  await reviewOf(o, STEP, made, file, { jobNumber: 'J-1', deps: { ask } });
  assert.equal(asked, null);
});

test('an order off the judged-run list is not judged (4wq)', async () => {
  const off = { reviewHold: { held: false } };
  assert.match(heldWhy(false, off, 'not on the judged-run list (4wq)'),
    /4wq/);
  const { file } = order();
  const r = await judgeStep({ file, step: STEP, flow: {}, deps: {} });
  assert.match(r.message, /judged-run list/);
});

<<<<<<< HEAD
test('the signer\'s model is the footer\'s, never a line of the body',
  async () => {
    const runs = process.env.MF_JUDGED_RUNS_FILE;
    process.env.MF_JUDGING_HOLD_FILE = LIFTED;
    delete process.env.MF_JUDGED_RUNS_FILE;
    try {
      const { file } = order();
      fs.mkdirSync(path.join(path.dirname(file), 'docs'));
      let rec;
      const flow = { main: async ([, , recFile]) => {
        rec = JSON.parse(fs.readFileSync(recFile, 'utf8'));
      } };
      const ask = async ({ task }) => ({ model: 'claude-opus-4-1',
        costUsd: 0, units: {}, text: 'VERDICT: approved\n'
          + `Version: ${/^Version: (\w+)$/m.exec(task)[1]}\n`
          + 'Model: a-line-of-the-body\n' });
      await judgeStep({ file, step: STEP, flow, jobNumber: 'J-1',
        deps: { ask, loopCfg: { reviewHold: { held: false } } } });
      assert.equal(rec?.model, 'claude-opus-4-1');
    } finally {
      process.env.MF_JUDGING_HOLD_FILE = HELD;
      process.env.MF_JUDGED_RUNS_FILE = runs;
    }
  });

const FOUND = 'Findings: {"findings": [{"finding": "the headline is cut", '
  + '"kind": "composition"}]}';
// a tools reader's answers, and long points in both languages
const ANSWERS = [
  '1. The headline is cut off at the right edge.\n2. The hand holds the cup '
    + 'the wrong way.\n3. العنوان العربي مقطوع.\n- minor: warm the light',
  '- The headline is cut off.\n\nالعنوان مقطوع من اليمين.',
  'What works:\n- the light is good\n\nWhat fails: the headline is cut off '
    + 'and the price is wrong.',
  '## Points\n* headline cut off\n* wrong price\n- keep the light',
  `- ${'Move the mark to the calm ground. '.repeat(8)}END-EN\n`
    + `- ${'انقل العلامة إلى الأرضية الهادئة. '.repeat(8)}النهاية`,
];
const NOTHING = ['refused', 'I cannot see the picture.',
  '**VERDICT: changes-asked**'];

/** One judged step whose signer answers `said`, then `again` when it is
 * asked for its findings; what the maker and the signer were sent. */
async function judged(said, again = 'I have nothing to add.',
  silent = false) {
  const runs = process.env.MF_JUDGED_RUNS_FILE;
  process.env.MF_JUDGING_HOLD_FILE = LIFTED;
  delete process.env.MF_JUDGED_RUNS_FILE;
  try {
    const { file } = order();
    fs.mkdirSync(path.join(path.dirname(file), 'docs'));
    const made = [];
    const asks = [];
    const ask = async ({ task }) => {
      asks.push(task);
      const version = task.startsWith('Judge ')
        ? /^Version: (\w+)$/m.exec(task)[1] : undefined;
      if (!version && silent) throw new Error('the seat is silent');
      return { model: 'claude-opus-4-1', costUsd: 0, units: {},
        text: version ? `VERDICT: changes-asked\nVersion: ${version}\n${said}`
          : again };
    };
    const make = async (x) => { made.push(x.remake.points);
      return { ok: false, code: 'failed' }; };
    const run = () => judgeStep({ file, step: STEP, flow: {},
      jobNumber: 'J-1', deps: { ask, make,
        loopCfg: { reviewHold: { held: false } } } });
    await run();
    const rows = () => (JSON.parse(fs.readFileSync(file)).approvals ?? [])
      .filter((r) => r.kind === 'held');
    const outcome = async () => {
      const was = [process.env.MF_JUDGING_HOLD_FILE,
        process.env.MF_JUDGED_RUNS_FILE];
      process.env.MF_JUDGING_HOLD_FILE = LIFTED;
      delete process.env.MF_JUDGED_RUNS_FILE;
      try { return await withOutcome(file, run, 'J-1'); } finally {
        process.env.MF_JUDGING_HOLD_FILE = was[0];
        process.env.MF_JUDGED_RUNS_FILE = was[1];
      }
    };
    return { made, asks, run, rows, file, outcome };
  } finally {
    process.env.MF_JUDGING_HOLD_FILE = HELD;
    process.env.MF_JUDGED_RUNS_FILE = runs;
  }
}

test('the paid remake is told the whole answer, word for word', async () => {
  for (const said of ANSWERS) {
    const { made } = await judged(`${said}\n${FOUND}`);
    assert.equal(made.length, 1);
    const [[told]] = made;
    assert.ok(told.includes(`${said}\n${FOUND}`), told);
    assert.doesNotMatch(told, /^(Model|Cost|Tokens):/m);
  }
});

test('no declared finding: no make, the reviewer is asked again',
  async () => {
    for (const said of [...ANSWERS.slice(0, 4), ...NOTHING]) {
      const got = await judged(said);
      assert.equal(got.made.length, 0, said);
      assert.equal(got.asks.length, 2, said);
      assert.equal(got.rows().length, 1, said);
    }
  });

test('findings given when asked again buy the remake', async () => {
  const { made } = await judged('refused', FOUND);
  assert.equal(made.length, 1);
  assert.ok(made[0][0].includes('refused'));
});

test('faults listed, none declared, the reviewer silent for 40 hours: one '
  + 'row on the host\'s clock, no make', async () => {
  const start = Date.parse('2026-12-26T08:00:00Z');
  const got = await judged(ANSWERS[0], '', true);
  const store = marketingMemoryStore();
  // the real store, its leases granted: there is no run context here
  const env = { host: { ports: { store: Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) }) } } };
  const at = (min) => new Date(start + min * 60_000).toISOString();
  const rec = {};
  // what the host does with a run that ended held (order-held.ts)
  const run = async (min) => {
    const out = await got.outcome();
    assert.equal(out.code, 'held', JSON.stringify(out));
    await holdRun(env, 'demo-bakery', 'J-1', rec, out, at(min));
  };
  await run(0);
  const woken = [];
  for (const min of [5, 11, 30, 61, 300, 361, 721, 1081, 1441, 1801, 2161,
    2400]) {
    const due = await carried(env, 'demo-bakery', rec, at(min),
      (said) => releaseRow(got.file, 'J-1', said), async () => {});
    if (!due || !got.rows().length && woken.at(-1) === min) continue;
    if (got.rows().length) continue;
    woken.push(min);
    await run(min);
  }
  assert.deepEqual(woken, [11, 61, 361, 721, 1081, 1441, 1801, 2161]);
  assert.equal(got.asks.filter((t) => !t.startsWith('Judge ')).length, 9);
  assert.equal(got.made.length, 0);
  assert.equal(got.rows().length, 1);
  const alarms = await store.list('demo-bakery', 'alarm');
  assert.equal(alarms.records.length, 1, 'told once');
});

test('a picture file gone before or during the review: one row naming it, '
  + 'no make, over when it is back', async () => {
  const runs = process.env.MF_JUDGED_RUNS_FILE;
  process.env.MF_JUDGING_HOLD_FILE = LIFTED;
  delete process.env.MF_JUDGED_RUNS_FILE;
  try {
    for (const when of ['before', 'during']) {
      const { file, png } = order();
      fs.mkdirSync(path.join(path.dirname(file), 'docs'));
      let makes = 0;
      const ask = async ({ task }) => {
        if (when === 'during') fs.rmSync(png, { force: true });
        return { model: 'claude-opus-4-1', costUsd: 0, units: {},
          text: 'VERDICT: changes-asked\nVersion: '
            + `${/^Version: (\w+)$/m.exec(task)?.[1]}\n- flat\n${FOUND}` };
      };
      const run = () => judgeStep({ file, step: STEP, flow: {},
        jobNumber: 'J-1', deps: { ask,
          make: async () => { makes += 1; return { ok: false }; },
          loopCfg: { reviewHold: { held: false } } } });
      const rows = () => (JSON.parse(fs.readFileSync(file)).approvals ?? [])
        .filter((r) => r.kind === 'held');
      if (when === 'before') fs.rmSync(png);
      for (let n = 0; n < 2; n += 1) {
        const got = await run();
        assert.equal(got.ok, false);
      }
      assert.equal(makes, 0, when);
      assert.equal(rows().length, 1, when);
      assert.match(rows()[0].why, /a\.png is missing/);
      assert.ok(rows()[0].clock, 'the host asks again');
      fs.writeFileSync(png, 'one');
      if (when === 'before') await run();
      if (when === 'before') {
        assert.ok(!rows().some((r) => /is missing/.test(r.why)));
      }
    }
  } finally {
    process.env.MF_JUDGING_HOLD_FILE = HELD;
    process.env.MF_JUDGED_RUNS_FILE = runs;
  }
});

test('a picture removed after the ruling: the act buys nothing, one row '
  + 'names the file', async () => {
  const { file, made, png } = order();
  fs.mkdirSync(path.join(path.dirname(file), 'docs'));
  let makes = 0;
  const ask = async ({ task, model }) => {
    let text = had('I have it.');
    if (task.startsWith('Rule on this talk')) {
      fs.rmSync(png, { force: true });
      text = ruled('Cut the light.', false);
    }
    return { text, model, costUsd: 0, units: {} };
  };
  const ctx = { file, step: STEP, made, flow: {}, jobNumber: 'J-1',
    deps: { ask, make: async () => { makes += 1; return { ok: false }; },
      loopCfg: { reviewHold: { held: false } } } };
  for (const version of ['a', 'b', 'c', 'd']) {
    await reviewTalk(ctx, { version, ok: false, points: ['It is flat.'] });
  }
  const got = JSON.parse(fs.readFileSync(file));
  assert.equal(got.talks[0].stands, false);
  assert.equal(makes, 0);
  const rows = got.approvals.filter((r) => /a\.png is missing/.test(r.why));
  assert.equal(rows.length, 1);
  assert.ok(rows[0].clock);
||||||| merged common ancestors
=======
test('a judge with no concept or no brief is not asked', async () => {
  process.env.MF_JUDGING_HOLD_FILE = LIFTED;
  try {
    delete process.env.MF_JUDGED_RUNS_FILE;
    const { file, o } = order();
    delete o.intake;
    fs.writeFileSync(file, JSON.stringify(o));
    let asked = 0;
    const r = await judgeStep({ file, step: STEP, flow: {}, jobNumber: 'J-1',
      deps: { ask: async () => { asked++; },
        loopCfg: { reviewHold: { held: false } } } });
    assert.equal(r.code, 'failed', r.message);
    assert.match(r.message, /the judge is not asked: .*brief/);
    assert.equal(asked, 0);
  } finally { process.env.MF_JUDGING_HOLD_FILE = HELD; }
>>>>>>> origin/claude/w-fourth-join
});
