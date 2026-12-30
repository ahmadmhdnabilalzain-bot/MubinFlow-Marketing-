// The spend rule of a refused picture: one new picture and never a third;
// nothing is delivered without the picture; the manager's yes counts only
// where the director's no was a matter of taste (the real judge step).
import { lifting } from './lib/had-testkit.mjs';
import { FOUND } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileHeld, rowGone } from './lib/held-file.mjs';
import { judgeStep } from './lib/picture-judge.mjs';
import { withBasis } from './lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const MODEL = 'claude-opus-5-6';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** `seat`: the director's `verdict` and `taste`, the manager's `stands`. */
function world(t, seat) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'spend-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  fs.mkdirSync(path.join(dir, 'docs'));
  const png = (name) => {
    const at = path.join(dir, `${name}.png`);
    fs.writeFileSync(at, name);
    return at;
  };
  const file = path.join(dir, 'order.json');
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', files: [png('one')], orderFileVersion: 1 };
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, {
    client: 'c', orderVersion: 1,
    jobNumber: 'J-1', signed: ['website-concept'], records: [made] })));
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  delete process.env.MF_JUDGED_RUNS_FILE;
  const w = { file, makes: 0 };
  const answer = (task) => {
    // the two seats of a "stands": flat light is taste
    const lift = lifting(task, 'light');
    if (lift) return lift;
    // the judging task itself: a talk's task may quote the review whole
    const version = task.startsWith('Judge ')
      ? /^Version: \w+$/m.exec(task)[0] : undefined;
    if (version) {
      // a returned picture lists its finding; unlisted, the reviewer is
      // asked again and nothing is bought meanwhile
      const verdict = seat.verdict();
      const found = verdict === 'approved' ? '' : `${seat.taste
        ? 'Findings: {"findings":[{"finding":"The light is flat.",'
          + '"kind":"light"}]}' : FOUND}\n`;
      // a returned picture says whether its no is of taste (the task asks)
      const kind = verdict === 'approved' ? ''
        : `\n{"taste":${seat.taste}}`;
      return `${found}VERDICT: ${verdict}\n- The light is flat.\n${
        version}${kind}`;
    }
    if (task.includes('"confirmed"')) {
      return '{"confirmed":true,"words":"I have it."}';
    }
    if (task.includes('"stands"')) {
      return JSON.stringify({ stands: seat.stands, words: 'Ruled.' });
    }
    return '{"settled":false,"words":"The light is flat."}';
  };
  w.deps = { jobsRoot: dir, loopCfg: { reviewHold: { held: false } },
    ask: async ({ task }) => ({ model: MODEL, costUsd: 0,
      units: { tokensIn: 1, tokensOut: 1 }, text: answer(task) }),
    make: async () => {
      w.makes += 1;
      return { records: [{ ...made, files: [png(`new${w.makes}`)] }] };
    } };
  w.flow = { main: async (args) => {
    const order = read(file);
    const rec = read(args[2]);
    if (rec.kind === 'sign-off') order.signed.push(rec.artifact);
    else order.records.push(rec);
    fs.writeFileSync(file, JSON.stringify(order));
  } };
  w.run = () => judgeStep({ file, step: STEP, flow: w.flow,
    jobNumber: 'J-1', deps: w.deps });
  w.order = () => read(file);
  w.rows = () => (read(file).approvals ?? [])
    .filter((x) => x.kind === 'held');
  return w;
}

const refused = () => 'changes-asked';
const times = async (w, n) => {
  let got;
  for (let i = 0; i < n; i += 1) got = await w.run();
  return got;
};

const TALK = 'website-visuals/picture';
const REFUSED = 'website-visuals/picture-refused';
const matters = (w) => w.rows().map((r) => r.matter).sort();

for (const [name, seat, held] of [
  // the talk itself is held too: each hold has its row and its reason
  ['ruled against', { taste: true, stands: false }, [TALK, REFUSED]],
  ['a hard fault ruled for', { taste: false, stands: true }, [REFUSED]],
]) {
  test(`refused twice, ${name}: one new picture, held, nothing composed`,
    async (t) => {
      const w = world(t, { ...seat, verdict: refused });
      const last = await times(w, 5);
      assert.equal(last.ok, false, JSON.stringify(last));
      assert.equal(w.makes, 1, 'never a third paid make');
      assert.deepEqual(w.order().signed, ['website-concept']);
      assert.ok(!w.order().records.some((r) => r.composed));
      assert.deepEqual(matters(w), held);
    });
}

test('two holds on one step: lifting one leaves the other', async (t) => {
  const w = world(t, { taste: true, stands: false, verdict: refused });
  await times(w, 5);
  const [talk, own] = [TALK, REFUSED]
    .map((m) => w.rows().find((r) => r.matter === m));
  assert.notEqual(talk.why, own.why);
  assert.match(own.why, /client's own photo/);
  rowGone(w.file, TALK);
  assert.deepEqual(matters(w), [REFUSED]);
  await w.run();
  assert.deepEqual(matters(w), [TALK, REFUSED]);
  rowGone(w.file, REFUSED);
  assert.deepEqual(matters(w), [TALK]);
});

test('refused twice for taste, ruled for: signed on the ruling', async (t) => {
  const w = world(t, { taste: true, stands: true, verdict: refused });
  await times(w, 3);
  assert.equal(w.makes, 1);
  assert.ok(w.order().signed.includes(STEP), JSON.stringify(w.order().talks));
  assert.deepEqual(w.rows(), []);
});

test('held, then the client\'s photo arrives: on it goes, no make',
  async (t) => {
    let readings = 0;
    const w = world(t, { taste: false, stands: false,
      verdict: () => ((readings += 1) > 2 ? 'approved' : 'changes-asked') });
    await times(w, 4);
    const [before] = w.order().talks;
    assert.ok(!before.turns.some((x) => /ruled work.*begins/.test(x.text)),
      'a free try was spent with nothing new to try');
    await times(w, 2);
    assert.equal(w.order().talks[0].turns.length, before.turns.length,
      'a held talk grows with every run');
    assert.match(w.rows().find((r) => r.matter === REFUSED).why,
      /client's own photo, sent in the chat/);
    // the upload road: the looked-at photo is on the signed intake
    const dir = path.dirname(w.file);
    const photo = path.join(dir, 'shop.png');
    fs.writeFileSync(photo, 'the shop');
    const intake = path.join(dir, 'intake.json');
    fs.writeFileSync(intake, JSON.stringify({ brief: 'the brief in the '
      + 'client\'s own words', uploads: [{ name: 'shop.png',
      ref: photo, use: { allowed: true }, look: { own: true, sharp: true,
        privateData: false, shows: 'the shop' } }] }));
    fs.writeFileSync(w.file, JSON.stringify({ ...w.order(),
      intake: { kind: 'chat', file: intake } }));
    await times(w, 2);
    const after = w.order();
    assert.ok(after.signed.includes(STEP), JSON.stringify(after.talks));
    assert.equal(w.makes, 1, 'the photo cost no make');
    assert.ok(after.records.some((r) => r.client));
    assert.deepEqual(w.rows(), []);
  });

test('the new picture is judged anew and signed', async (t) => {
  const seat = { taste: false, stands: false };
  let n = 0;
  const w = world(t, { ...seat,
    verdict: () => (n++ ? 'approved' : 'changes-asked') });
  await times(w, 2);
  assert.equal(w.makes, 1);
  assert.ok(w.order().signed.includes(STEP));
});

// whatever road left them: a passed picture holds nothing of its own step
test('approved: both picture rows of the step go, no other', async (t) => {
  const w = world(t, { taste: false, stands: false,
    verdict: () => 'approved' });
  const other = 'website-concept/picture';
  for (const matter of [TALK, REFUSED, other]) {
    fileHeld(w.file, { order: 'J-1', matter, seat: 'generation-specialist',
      why: `${matter} is held` });
  }
  await w.run();
  assert.ok(w.order().signed.includes(STEP));
  assert.deepEqual(matters(w), [other]);
});
