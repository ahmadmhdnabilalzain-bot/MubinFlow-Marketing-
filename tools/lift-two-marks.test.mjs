// "stands" lifts a matter of taste only by two marks, on the media and the
// people roads, through the one shared question (lift-ask.mjs).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { withBasis } from './lib/judge-basis-testkit.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { HARD_WORDS } from './lib/hard-words.mjs';
import { HARD_KINDS } from './lib/may-lift.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { peopleTalks } from './lib/people-talk.mjs';
import { judgeStep } from './lib/picture-judge.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';
import { reviewOf } from './lib/talk-seats.mjs';
import { reading } from './talk-probes/plant.mjs';

const STEP = 'website-visuals';
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));

/** One returned media review, ruled "stands"; `kind`: what both seats say. */
async function media(text, kind = 'light') {
  const dir = temp();
  const take = path.join(dir, 'a.png');
  fs.writeFileSync(take, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    piece: 'p1', role: 'creative-director', maker: 'film-editor',
    media: [take] };
  const calls = { lift: 0, rule: 0 };
  const say = async (_agent, { task }) => {
    const lift = lifting(task, kind);
    if (lift) {
      calls.lift += 1;
      return lift;
    }
    if (task.includes('"stands"')) {
      calls.rule += 1;
      return ruled('It stands.', true);
    }
    if (task.includes('"settled"')) {
      return JSON.stringify({ settled: false, words: text });
    }
    return had('I have it.');
  };
  let got;
  for (let i = 0; i < 6; i += 1) {
    got = await mediaTalk({ a, returned: true, say, text });
    if (got.talk.state === 'confirmed') break;
  }
  assert.equal(got.talk.stands, true, 'set-up: not ruled');
  return { fault: reviewTalkFault(got.line), asked: calls.lift, calls,
    talk: got.talk,
    take, again: (returned = true) => mediaTalk({ a, returned, say,
      text: returned ? text : 'Fine now.' }) };
}

/** A picture step the director refuses for `fault`, marked taste, every
 * reading, until ruled "stands". */
async function picture(fault, kind = 'light') {
  const dir = temp();
  const png = (n) => {
    const f = path.join(dir, `p${n}.png`);
    fs.writeFileSync(f, `picture ${n}`);
    return f;
  };
  const made = { artifact: STEP, role: 'generation-specialist', kind: 'make',
    round: 1, files: [png(1)], findings: 0, points: [], returns: 0,
    decidedBy: null, done: true, talks: [], orderFileVersion: 1 };
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'docs'));
  fs.writeFileSync(file, JSON.stringify(withBasis(dir, { client: 'c',
    orderVersion: 1, records: [made], signed: ['website-concept'] })));
  let pictures = 1;
  const ask = async ({ task, model }) => {
    let text = lifting(task, kind) ?? had('I have it.');
    if (task.startsWith('Judge the ')) {
      const version = /^Version: (\w+)$/m.exec(task)[1];
      text = `VERDICT: changes-asked\nVersion: ${version}\n- ${fault}\n`
        + 'Findings: {"findings": [{"finding": "' + fault + '", "kind": '
        + '"light"}]}\n{"taste":true}';
    } else if (task.startsWith('Rule on this talk')) {
      text = ruled('It stands.', true);
    }
    return { text, model, costUsd: 0, units: { tokensIn: 0, tokensOut: 0 } };
  };
  const make = async () => {
    pictures += 1;
    return { ok: true, records: [{ ...made, files: [png(pictures)] }] };
  };
  const hold = path.join(dir, 'hold.json');
  fs.writeFileSync(hold, '{"held":false,"needs":[]}');
  process.env.MF_JUDGING_HOLD_FILE = hold;
  const flow = { main: async ([, f, recFile]) => {
    const order = JSON.parse(fs.readFileSync(f, 'utf8'));
    const rec = JSON.parse(fs.readFileSync(recFile, 'utf8'));
    if (rec.kind === 'make') order.records.push(rec);
    else order.signed.push(rec.artifact);
    fs.writeFileSync(f, JSON.stringify(order));
  } };
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  for (let n = 0; n < 6 && !read().signed.includes(STEP); n += 1) {
    await judgeStep({ file, step: STEP, flow, jobNumber: 'J-1', deps: {
      ask: reading(ask), make, jobsRoot: dir,
      loopCfg: { reviewHold: { held: false } } } });
  }
  return { signed: read().signed.filter((x) => x === STEP) };
}

test('pure taste, both seats: the review passes, one question each',
  async () => {
    const got = await media('The light is flat.');
    assert.equal(got.fault, '');
    assert.equal(got.asked, 2);
  });

for (const [name, text, kind] of [
  ['a hard kind a seat names', 'The hand is odd.', 'defect'],
  ['a real person without consent', 'A face, used without consent.'],
  ['a wrong price', 'The price shown is wrong.'],
  ['broken Arabic', 'The Arabic line is broken.'],
  ['a rival\'s mark', 'The rival logo is on the shirt.'],
  ['under age', 'The man looks under 18.'],
  ['Arabic: a child', 'في الصورة طفل.']]) {
  test(`"stands" passes no media review: ${name}`, async () => {
    const got = await media(text, kind);
    assert.match(got.fault, /unlifted/);
    assert.equal(got.talk.lifted, false);
  });
}

test('every hard kind has a word the net catches, in both languages', () => {
  assert.deepEqual(Object.keys(HARD_WORDS), HARD_KINDS);
  for (const [kind, words] of [['consent', 'consent موافقة'],
    ['real-person', 'face وجه'], ['age', 'child طفل'],
    ['claim', 'guarantee ضمان'], ['price-offer', 'AED درهم'],
    ['law-platform', 'licence رخصة'], ['text-arabic', 'arabic عربي'],
    ['client-no', 'client العميل'], ['gate', 'gate مرفوض']]) {
    for (const [i, word] of words.split(' ').entries()) {
      assert.ok(HARD_WORDS[kind][i].test(word), `${kind}: ${word}`);
    }
  }
});

/** A people take refused twice, ruled "stands". */
async function people(words, taste) {
  const dir = temp();
  let asked = 0;
  const talk = peopleTalks({ job: 'J1', dir, ask: async (q) => {
    const lift = lifting(q.task);
    if (lift) asked += 1;
    return { text: lift ?? (q.task.includes('"stands"')
      ? ruled('Stands: taste.', true) : had('I have it.')) };
  } });
  await talk.heard({ key: 'k', bytes: '1',
    verdict: { believed: false, words, taste } });
  await talk.spent({ key: 'k' });
  const [t] = JSON.parse(fs.readFileSync(
    path.join(dir, 'people', 'talks.json'), 'utf8'));
  return { talk, t, asked, dir, ruled: talk.ruledOn('k') };
}

test('a people take refused for taste alone is lifted by both seats',
  async () => {
    const got = await people('The wall colour is dull.', true);
    assert.equal(got.ruled.stands, true);
    assert.equal(got.asked, 2);
  });

test('a person who does not look real is hard, whoever rules', async () => {
  const got = await people('', false);
  got.talk.told({ key: 'k', why: 'not accepted' });
  assert.equal(got.t.turns.find((x) => x.kind === 'ruling').text,
    'Stands: taste.', 'filed as said');
  assert.equal(got.t.stands, false, 'not closed as standing');
  const rows = JSON.parse(fs.readFileSync(
    path.join(got.dir, 'held.json'), 'utf8'));
  assert.equal(rows.length, 1);
  assert.match(rows[0].why, /a manager cannot lift this/);
  assert.match(rows[0].why, /release one more take, or another person/);
  assert.equal(got.asked, 0, 'no paid question');
});

// the cases of the earlier hard-finding file, on the joined roads
const HARDS = ['A real person\'s face, used without consent.',
  'The person looks under 18.', 'The claim "UAE number one" is unproven.',
  'The price shown is wrong.', 'The Arabic line is broken.',
  'The client said no red, and it is red.'];
for (const hard of HARDS) {
  test(`"stands" passes no media review returned: ${hard}`, async () => {
    assert.match((await media(hard)).fault, /unlifted/);
  });
  test(`"stands" signs no picture returned: ${hard}`, async () => {
    assert.deepEqual((await picture(hard)).signed, []);
  });
}

test('a picture of taste alone, both seats: signed on the ruling',
  async () => {
    const got = await picture('The light is flat.');
    assert.deepEqual(got.signed, ['website-visuals']);
  });

test('a picture a seat finds a defect in is not signed', async () => {
  assert.deepEqual((await picture('The hand is odd.', 'defect')).signed, []);
});

test('pure taste in Arabic is lifted by both seats', async () => {
  assert.equal((await media('الإضاءة باهتة والقص ضيق.')).fault, '');
});

test('a "stands" that lifts nothing keeps one row and buys nothing again',
  async () => {
    const got = await media('No consent.', 'consent');
    const again = await got.again();
    assert.match(reviewTalkFault(again.line), /unlifted/);
    assert.equal(got.calls.rule, 1, 'no new ruling');
    assert.equal(got.calls.lift, got.asked, 'no new paid question');
  });

test('other bytes get a new talk, and the held take\'s row ends', async () => {
  const got = await media('No consent.', 'consent');
  fs.writeFileSync(got.take, 'take two');
  const again = await got.again(false);
  assert.equal(reviewTalkFault(again.line), '');
  assert.notEqual(again.talk.id, got.talk.id);
});

test('media: the verdict line is no finding, and hides none', async () => {
  const marks = (text) => reviewOf({ asker: 'cd', question: text,
    turns: [{ by: 'cd', kind: 'event' },
      { by: 'cd', kind: 'again', text }] }).trim();
  assert.equal(marks('The light is flat.\nVerdict: returned'),
    'The light is flat.');
  const hidden = 'السعر خطأ Verdict: returned';
  assert.equal(marks(hidden), hidden);
  const got = await media('The light is flat.\nVerdict: returned');
  assert.equal(got.fault, '', 'plain taste ends');
});

test('the shelf\'s live seats can ask both marks', async () => {
  const asked = [];
  const ask = async (seat, task) => {
    asked.push(seat);
    return lifting(task, 'light');
  };
  const talk = { asker: 'creative-director', to: 'film-editor',
    ruler: 'operations-manager', question: 'q', turns: [{ by:
    'creative-director', kind: 'again', text: 'The light is flat.' }] };
  const got = await judgeSeats({ ask }).lift(talk, { work: 'the take' });
  assert.equal(got.lifted, true, got.why);
  assert.equal(asked.length, 2);
});
