// The creative director's judge of a picture step (LEDGER 4ld, 4kp):
// refused under the owner's judging hold (4oj), signed only after an
// approved review of that same version, never by the client. The hold
// read here is a test file (MF_JUDGING_HOLD_FILE), held or lifted by
// each test, so the suite says the same whatever the owner's file
// says; verdicts are stand-ins at function level.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingHeld } from './lib/judging-hold.mjs';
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
  const o = { client: 'c', orderVersion: 1, records: [made],
    signed: ['website-concept', 'website-concept-pictures'] };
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
  o.records.unshift({ artifact: 'website-concept', files: [doc] });
  fs.mkdirSync(path.join(path.dirname(file), 'docs'));
  let asked;
  const ask = async (a) => {
    asked = a;
    return { text: 'VERDICT: changes-asked', model: 'claude-opus-5-6' };
  };
  await reviewOf(o, STEP, made, file, { jobNumber: 'J-1', deps: { ask } });
  assert.equal(asked.step, 'review');
  assert.match(asked.task, /Quiet harbour/);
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

test('the paid remake is told each point whole, over three lines, EN and '
  + 'AR', async () => {
  const runs = process.env.MF_JUDGED_RUNS_FILE;
  process.env.MF_JUDGING_HOLD_FILE = LIFTED;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const en = 'Move the mark out of the sky and give it the calm ground at '
    + 'the foot of the frame, where the eye rests after the loaf and the '
    + 'hand that holds it, and keep the warm light on it END-EN.';
  const ar = 'انقل العلامة من السماء إلى الأرضية الهادئة أسفل الصورة، حيث '
    + 'تستقر العين بعد الرغيف واليد التي تحمله، وأبقِ الضوء الدافئ عليها، '
    + 'ولا تغيّر شيئًا آخر في المشهد ولا في ترتيب العناصر داخل الإطار آخر.';
  // the signer's own answer breaks a point over lines of its own too
  const broken = (s) => `- ${s.replace(/(.{60}\S*) /g, '$1\n  ')}`;
  try {
    const { file } = order();
    fs.mkdirSync(path.join(path.dirname(file), 'docs'));
    let got;
    const ask = async ({ task }) => ({ model: 'claude-opus-4-1', costUsd: 0,
      units: {}, text: 'VERDICT: changes-asked\nVersion: '
        + `${/^Version: (\w+)$/m.exec(task)[1]}\n${broken(en)}\n- ${ar}\n` });
    const make = async (x) => { got = x.remake.points;
      return { ok: false, code: 'failed' }; };
    await judgeStep({ file, step: STEP, flow: {}, jobNumber: 'J-1',
      deps: { ask, make, loopCfg: { reviewHold: { held: false } } } });
    assert.deepEqual(got, [en, ar]);
    const rec = JSON.parse(fs.readFileSync(path.join(path.dirname(file),
      'docs', `${STEP}-review.record.json`), 'utf8'));
    assert.deepEqual(rec, { verdict: 'changes-asked', points: [en, ar],
      findings: [] });
  } finally {
    process.env.MF_JUDGING_HOLD_FILE = HELD;
    process.env.MF_JUDGED_RUNS_FILE = runs;
  }
});
