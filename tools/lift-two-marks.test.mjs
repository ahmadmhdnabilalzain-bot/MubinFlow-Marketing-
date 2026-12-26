// "stands" lifts a matter of taste only by two marks, on the media and the
// people roads, through the one shared question (lift-ask.mjs).
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { HARD_WORDS } from './lib/hard-words.mjs';
import { HARD_KINDS } from './lib/may-lift.mjs';
import { mediaTalk, reviewTalkFault } from './lib/media-talk.mjs';
import { peopleTalks } from './lib/people-talk.mjs';

const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'two-'));

/** One returned media review, ruled "stands"; `kind`: what both seats say. */
async function media(text, kind = 'light') {
  const dir = temp();
  const take = path.join(dir, 'a.png');
  fs.writeFileSync(take, 'take one');
  const a = { out: path.join(dir, 'r.md'), job: 'INT-r', step: 's',
    piece: 'p1', role: 'creative-director', maker: 'film-editor',
    media: [take] };
  let asked = 0;
  const say = async (_agent, { task }) => {
    const lift = lifting(task, kind);
    if (lift) {
      asked += 1;
      return lift;
    }
    if (task.includes('"stands"')) return ruled('It stands.', true);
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
  return { fault: reviewTalkFault(got.line), asked, talk: got.talk };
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
    path.join(got.dir, 'people', 'held.json'), 'utf8'));
  assert.equal(rows.length, 1);
  assert.match(rows[0].why, /a manager cannot lift this/);
  assert.match(rows[0].why, /release one more take, or another person/);
  assert.equal(got.asked, 0, 'no paid question');
});
