// The block of the cheap-look list (LEDGER 5co): the plan, the review that
// answers every line, the record bound to the bytes, and the roads.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { register } from 'tsx/esm/api';
import { answerFaults, eyeReview, reviewTask, viewOf,
} from './lib/cheap-look/eye.mjs';
import { eyePage, eyePicture, pictureFaultsOnFile, PAID_LIMIT, recordFaults,
  recordFor } from './lib/cheap-look/gate.mjs';
import { readList } from './lib/cheap-look/list.mjs';
import { CONFIRM_SYSTEM, WHOLE_SYSTEM }
  from './lib/cheap-look/judge.mjs';
import { planFaults } from './lib/cheap-look/plan.mjs';
import { previewOne } from './lib/preview-run.mjs';
import { clearEye, concept, facts, prompt, seams }
  from './lib/preview-testkit.mjs';

register();
const m = await import('../packages/marketing/src/marketing/index.ts');
const list = readList();
const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'cheap-gate-'));
const answers = (over = {}, views = ['desktop']) => Object.fromEntries(
  list.map((l) => [l.id, over[l.id] ?? { verdict: views.includes(viewOf(l.id))
    ? 'clear' : 'unseen' }]));
// two case sheet pictures for the whole comparison
process.env.MF_CASE_SHEETS = fs.mkdtempSync(path.join(os.tmpdir(), 'cases-'));
for (const n of ['a.jpg', 'b.jpg']) {
  fs.writeFileSync(path.join(process.env.MF_CASE_SHEETS, n), n);
}
/** A reader: the lines answer, a second look that agrees, and a whole
 * comparison that finds nothing. */
const say = (lines) => async (r = {}) => {
  if (r.system === CONFIRM_SYSTEM) {
    const agree = [...r.task.matchAll(/^(C\d+) /gm)].map((m) => m[1]);
    return { text: JSON.stringify({ agree }), costUsd: 0.01 };
  }
  const text = r.system === WHOLE_SYSTEM
    ? '{"cheapest":"A","apart":"none"}' : JSON.stringify({ lines: Object
      .fromEntries(Object.entries(lines).map(([id, a]) => [id, a.where
        ? { seen: 'seen there', how: 'its test is met', ...a } : a])) });
  return { text, costUsd: 0.01 };
};
const shot = (view = 'desktop') => [{ view, name: 'a.jpg',
  bytes: Buffer.from('x') }];

test('a plan that asks for a cheap thing is refused', () => {
  const out = planFaults('Three feature cards under a stock photo of a '
    + 'handshake, and a marquee of logos.');
  assert.deepEqual(out.map((f) => f.split(' ')[2]), ['C10', 'C47', 'C75']);
});

test('a plan that forbids the thing is not asking for it', () => {
  assert.deepEqual(planFaults('A stone wall in low sun. No stock photo, no '
    + 'handshake, never a marquee.'), []);
});

test('an answer that skips a line is refused and asked again', async () => {
  const { C57: _gone, ...less } = answers();
  const asked = [];
  const ask = async (r) => {
    asked.push(r.task);
    return { text: JSON.stringify({ lines: asked.length === 1 ? less
      : answers() }) };
  };
  const got = await eyeReview({ ask, pictures: shot() });
  assert.equal(got.ok, true);
  assert.equal(got.calls, 2);
  assert.match(asked[1], /1 lines skipped \(C57\)/);
});

test('"clear" without the picture for the line is not accepted', () => {
  const lines = answers({ C95: { verdict: 'clear' } });
  assert.deepEqual(answerFaults(lines, ['desktop']),
    ['C95 is "clear" with no phone picture']);
});

test('twice refused: the piece does not go on', async () => {
  const got = await eyeReview({ ask: async () => ({ text: 'all good' }),
    pictures: shot() });
  assert.equal(got.ok, false);
  assert.match(got.faults[0], /review refused/);
});

test('one broken line stops it, with its place and its instead', async () => {
  const got = await eyeReview({ ask: say(answers({ C7: { verdict: 'broken',
    where: 'top left' } })), pictures: shot() });
  assert.equal(got.ok, false);
  assert.match(got.faults.join(), /cheap look C7: top left; instead its/);
});

test('a built page is reviewed only with every view', async () => {
  const got = await eyeReview({ kind: 'page', pictures: shot(),
    ask: async () => assert.fail('asked without its views') });
  assert.match(got.faults[0], /no phone and movement to review/);
});

test('the record is bound to the very bytes reviewed', () => {
  const file = path.join(tmp(), 'a.png');
  fs.writeFileSync(file, 'one');
  const record = recordFor(file, { ok: true, broken: [], faults: [] });
  assert.deepEqual(recordFaults(file, record), []);
  fs.writeFileSync(file, 'two');
  assert.match(recordFaults(file, record)[0], /other bytes/);
  assert.match(recordFaults(file, undefined)[0], /never reviewed/);
});

test('a broken picture stays stopped on file; a clear one passes',
  async () => {
    const file = path.join(tmp(), 'preview.png');
    fs.writeFileSync(file, 'png');
    assert.match(pictureFaultsOnFile(file)[0], /never reviewed/);
    await eyePicture(file, Buffer.from('x'), { ask: say(answers({
      C49: { verdict: 'broken', where: 'the hand' } })) });
    assert.match(pictureFaultsOnFile(file)[0], /C49: the hand/);
    await eyePicture(file, Buffer.from('x'), { ask: say(answers()) });
    assert.deepEqual(pictureFaultsOnFile(file), []);
  });

test('a built page: broken lines are filed and returned', async () => {
  const dir = tmp();
  const file = path.join(dir, 'index.html');
  fs.writeFileSync(file, '<p>x</p>');
  const views = ['desktop', 'phone', 'movement'];
  const stills = async () => views.map((v) => ({ view: v, name: `${v}.jpg`,
    bytes: Buffer.from('x') }));
  const got = await eyePage(file, { stills, ask: say(answers({ C111: {
    verdict: 'broken', where: 'after the first screen' } }, views)) });
  assert.equal(got.ok, false);
  assert.ok(fs.existsSync(path.join(dir, 'cheap-look.json')));
});

test('the concept picture: a plan fault is never paid for', async () => {
  const s = seams({ prompts: [prompt('Three feature cards below.')] });
  const row = await previewOne(concept(), facts({}, { m }), s.d);
  assert.equal(row.outcome, 'held');
  assert.equal(s.calls.image, 0);
  assert.match(row.reasons.join(), /cheap look C10/);
});

test('two paid makes that break the list: never a third', async () => {
  const s = seams();
  s.d.eye = async (file) => {
    await clearEye(file);
    return { ok: false, faults: ['cheap look C7: x'], costUsd: 0 };
  };
  const row = await previewOne(concept(), facts({}, { m }), s.d);
  assert.equal(row.outcome, 'held');
  assert.equal(s.calls.image, PAID_LIMIT);
  assert.match(row.reasons.join(), /not made a third time/);
});

test('the review task names the lines no picture can show', () => {
  const list = 'C1. **Never** a.\nC95. **Never** b.\nC101. **Never** c.';
  const task = reviewTask({ pictures: [{ view: 'desktop', name: 'a' }],
    sheets: [], list });
  assert.match(task, /can show C95, C101: answer each of them "unseen"/);
});
