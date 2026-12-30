// Runs the real judge of a made picture step (picture-judge): refused,
// made again by the real remake road, read again by the director. The
// seats are stand-ins; the flow is a small one with the real step gate.
import { FOUND } from '../lib/refused-testkit.mjs';
import 'tsx';
import { counted } from './calls.mjs';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeStep, signRecord } from '../lib/picture-judge.mjs';
import { modelOfAgent } from '../lib/seat-model.mjs';
import { doneProblems } from '../lib/step-loop.mjs';
import { had, ruled } from '../lib/had-testkit.mjs';
import { makes, MARK, reading, SAME, seen, seesNew, step, walking }
  from './plant.mjs';
import assert from 'node:assert/strict';
import { FREES } from '../lib/picture-client.mjs';
import { endsHeld } from './held-end.mjs';
import { released } from './shelf.mjs';
import { talkProblems } from '../lib/talks.mjs';
import { withBasis } from '../lib/judge-basis-testkit.mjs';

const STEP = 'website-visuals';
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

const flow = { main: async ([, file, recFile]) => {
  const order = read(file);
  const rec = read(recFile);
  const bad = doneProblems(rec);
  if (bad.length) return void console.log(`REFUSED ${bad.join('; ')}`);
  if (rec.kind === 'make') order.records.push(rec);
  else order.signed.push(rec.artifact);
  fs.writeFileSync(file, JSON.stringify(order));
} };

function setUp() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'talk-pic-'));
  const png = (n, more = '') => { const f = path.join(dir, `p${n}.png`);
    fs.writeFileSync(f, `picture ${n}${more}`); return f; };
  const made = { artifact: STEP, role: 'generation-specialist',
    kind: 'make', round: 1, files: [png(1)], findings: 0, points: [],
    returns: 0, decidedBy: null, done: true, talks: [],
    orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, { client: 'c',
    orderVersion: 1, records: [made], signed: ['website-concept'] })));
  return { dir, file, png, made };
}

/** `passes(n)`: whether the director approves reading n. */
async function run(passes, t = setUp()) {
  let readings = 0;
  let pictures = 1;
  const ask = async ({ task, model, files }) => {
    const units = { tokensIn: 0, tokensOut: 0 };
    let text = had('I have it.');
    if (task.startsWith('Judge the ')) {
      readings += 1;
      const version = /^Version: (\w+)$/m.exec(task)[1];
      text = `VERDICT: ${passes(readings) || seesNew(files)
        ? 'approved' : 'changes-asked'}`
        + `\nVersion: ${version}\n- the light is flat\n${FOUND}`;
    } else if (task.startsWith('The manager ruled that the picture')) {
      text = 'I will compose the step from the brand.';
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled('the step is made without it.', false);
    } else if (task.includes('"settled"')) {
      text = '{"settled":false,"words":"The light is flat."}';
    }
    return { text, model, costUsd: 0, units };
  };
  // the maker changes the picture only where it was handed the ruling
  const make = async (given) => { pictures += 1; return { ok: true,
    records: [{ ...t.made,
      files: [t.png(pictures, makes(given))] }] }; };
  const deps = { ask: reading(counted(ask)), make: counted(make),
    jobsRoot: t.dir,
    loopCfg: { reviewHold: { held: false } } };
  const saved = [process.env.MF_JUDGING_HOLD_FILE,
    process.env.MF_JUDGED_RUNS_FILE];
  const hold = path.join(t.dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  Object.assign(process.env, { MF_JUDGING_HOLD_FILE: hold });
  delete process.env.MF_JUDGED_RUNS_FILE;
  try {
    let order = read(t.file);
    for (let n = 0; n < 6 && !order.signed.includes(STEP); n += 1) {
      await judgeStep({ file: t.file, step: STEP, flow, jobNumber: 'J-1',
        deps });
      order = read(t.file);
    }
    return order;
  } finally {
    ['MF_JUDGING_HOLD_FILE', 'MF_JUDGED_RUNS_FILE'].forEach((k, i) => {
      if (saved[i] === undefined) delete process.env[k];
      else process.env[k] = saved[i];
    });
  }
}

/** Both pictures are bought by the time the manager rules. The row carries
 * the ruling whole and says how new work comes in; its release buys one
 * more make (lib/picture-remake.mjs), and that maker is handed the row. */
function handRow({ file }) {
  const row = read(file).approvals
    .find((r) => r.matter === `${STEP}/picture-refused`);
  assert.ok(row.why.includes(MARK), 'the row lacks the ruling');
  seen.reached += 1;
  assert.ok(row.why.includes(FREES), 'the row lacks the way in');
}

/** Where the ruling's words go on this road. Before: into the prompt of
 * a step composed on the ruling, a flow since removed. Now: both makes are
 * bought before the manager rules, so no maker call follows; the words are
 * on the held row, whole, for whoever sends the next picture. */
function wordsOnRow({ file }) {
  const rows = read(file).approvals ?? [];
  if (rows.some((r) => r.matter === `${STEP}/picture-refused`
    && r.why.includes(MARK))) seen.reached += 1;
}

/** The client's photo, sent by the upload road: on the signed intake. */
function sendPhoto({ dir, file }, bytes = 'the shop') {
  const photo = path.join(dir, 'shop.png');
  fs.writeFileSync(photo, bytes);
  const intake = path.join(dir, 'intake.json');
  // the upload adds to the signed intake: the client's words stay
  const signed = read(read(file).intake.file);
  fs.writeFileSync(intake, JSON.stringify({ ...signed, uploads: [{
    name: 'shop.png', ref: photo, use: { allowed: true }, look: { own: true,
      sharp: true, privateData: false, shows: 'the shop' } }] }));
  fs.writeFileSync(file, JSON.stringify({ ...read(file),
    intake: { kind: 'chat', file: intake } }));
}

// no make is left and no ruling lifts the refusal: the step's own row (no
// talk's) says the client's photo frees it, and the director passes that
const held = (asks) => ({ words: 'not signed', asks, open: 0, rows: [{
  matter: `${STEP}/picture-refused`, talk: false,
  says: 'freed by the client\'s own photo' }] });

export default async function probe() {
  const good = await run((n) => n > 1);
  const kept = setUp();
  // the director refuses what was made and passes the client's own photo
  let sent = false;
  // a release asks both sides again; a stop or the clock, the missing one
  endsHeld({ stop: held([2, 1]), late: held([2, 2]), quiet: held([2, 1]) },
    () => {
      sent = true;
      sendPhoto(kept);
    });
  const never = await step(() => run(() => sent, kept), (o) => (o.signed
    .includes(STEP) ? '' : talkProblems(o.talks ?? []).join('; ')
    || 'not signed'), walking() ? () => {
    handRow(kept);
    return released().then(() => run(() => false, kept));
  } : SAME);
  wordsOnRow(kept);
  // the returned walk: a person's release buys the next make, and its
  // maker is read at the seat
  if (['whole', 'two'].includes(process.env.TALK_PLANT)) {
    await released();
    await run(() => false, kept).catch(() => {});
  }
  const open = { ...good, talks: good.talks.map((x) =>
    ({ ...x, state: 'answered' })) };
  const rec = signRecord(open, good.records.at(-1),
    { model: modelOfAgent('creative-director'), reviewFile: '/none' });
  return { block: doneProblems(rec), confirmed: good.talks[0],
    third: walking()
      ? read(kept.file).talks[0] : never.talks[0] };
}
