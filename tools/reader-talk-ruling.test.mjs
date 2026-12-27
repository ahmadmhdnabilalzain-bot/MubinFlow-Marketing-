// The reader's talk on a piece: a ruling reaches the writer, and one the
// writer does not act on holds with nothing more paid (LEDGER 5df).
// Seats are stand-ins; nothing is paid.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgingDoors } from './lib/social-order-judge.mjs';
import { fileTalks } from './lib/talk-seat.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';

const BRIEF = { business: 'Kestrel Bakery', offer: 'Bread for cafes',
  languages: ['en'], positioning: { buyer: { say: 'A cafe owner' },
    today: [{ say: 'Bread arrives late' }], cost: [{ say: 'Lost covers' }],
    difference: [{ say: 'Loaves are at your door by six' }] } };
const PIECE = { kind: 'post', day: '2027-01-05', platform: 'instagram',
  picture: 'a baker hands a warm loaf to a cafe owner at dawn',
  caption: { en: 'Loaves are at your door by six.' },
  campaign: { idea: 'Bread before the first cup',
    difference: 'Loaves are at your door by six',
    opens: { who: 'buyer', at: 'the cafe door' },
    scene: { moment: 'a warm loaf changes hands', who: 'a cafe owner',
      trouble: 'the first guests find no bread' },
    question: 'Will it be here tomorrow?', buyer: 'A cafe owner',
    today: 'Bread arrives late',
    things: [{ thing: 'loaf', why: 'it is what they sell' }] } };
const reading = (ok) => ({ myBusiness: true, clearInThree: true,
  coverShows: true, offerClear: true, wantsMore: true, stronger: ok,
  memorable: true, drama: false, standIns: [], repeats: [], silly: [],
  offered: 'Bread by six', differs: 'It is on time' });

const OWN = 'Say the hour before I take it.';
const say = (confirmed, words) => JSON.stringify({ confirmed, words });

async function run({ takes, stands, changes, spaced, reads: answer, dir = fs
  .mkdtempSync(path.join(os.tmpdir(), 'reader-words-')) }) {
  const talksOf = () => fileTalks(path.join(dir, 'talks.json'));
  const orders = [];
  const paid = [];
  const asks = [];
  let reads = 0;
  const writer = async (_b, was, why) => {
    if (JSON.stringify(why ?? '').includes('Name the hour.')) {
      orders.push(why);
      paid.push('ruled');
      if (spaced) return { ...was, caption: { en: ` ${was.caption.en}  \n` } };
      if (!changes) return was;
    }
    return { ...was, caption: { en: `${was.caption.en} Six.` } };
  };
  const { designed } = judgingDoors({ dir: () => dir, jobOf: () => 'J-1',
    talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => BRIEF, brandFor: async () => ({}),
    buyer: async () => {
      paid.push('buyer');
      return reading(reads++ >= takes);
    },
    resume: async (_c, _o, _k, _asked, make) => make(),
    refusedIdeas: () => [], gated: async (_c, _o, w) => w,
    setOfPiece: async () => ({ opening: false, used: [], things: [],
      passed: [] }),
    door: async (_s, _r, _c, _o, fn) => fn(),
    agents: { repair: writer, revise: writer },
    talkSay: () => async (_role, step, task) => {
      // a missing hour is no matter of taste: every sentence is hard
      const lift = task && lifting(task, {});
      if (lift) return lift;
      if (step === 'read') {
        asks.push(step);
        return answer ? answer(asks.length) : say(reads > takes, OWN);
      }
      // the director takes the piece made on the ruling
      if (step === 'confirm') return '{"settled":true,"words":"I take it."}';
      return step === 'have' ? had('I have the ruling.')
        : ruled('Name the hour.', stands);
    },
  });
  const done = designed('c', 'o', PIECE, '', 'p1', '', true);
  const rows = () => openRows(path.join(dir, 'order.json'));
  return { done, orders, paid, asks, rows, talks: () => talksOf().talks };
}

test('a ruling that does not stand reaches the writer', async () => {
  const r = await run({ takes: 99, stands: false, changes: true });
  await r.done;
  assert.equal(r.orders.length, 1);
});

test('a writer who changes nothing on the ruling holds', async () => {
  const r = await run({ takes: 99, stands: false, changes: false });
  await assert.rejects(r.done, /ruled and not acted on/);
  // held: no buyer is paid to read the same words again
  assert.equal(r.paid.at(-1), 'ruled');
});

test('a remake that differs only in spaces is no new work', async () => {
  const r = await run({ takes: 99, stands: false, spaced: true });
  await assert.rejects(r.done, /ruled and not acted on/);
  assert.equal(r.paid.at(-1), 'ruled', 'no buyer paid to read it again');
});

const yes = (r) => r.talks()[0].turns.filter((x) => x.kind === 'confirm'
  && x.by === 'creative-director');

test('a director who says no in words is not filed as a yes', async () => {
  const r = await run({ takes: 1, stands: true, changes: true,
    reads: (n) => (n === 1 ? say(false, OWN)
      : 'No. I do not take this version.') });
  await assert.rejects(r.done, /not confirmed/);
  // the first no, then three asks and held
  assert.equal(r.asks.length, 4);
  assert.equal(yes(r).length, 0);
});

test('an answer with no confirmed field is asked again', async () => {
  const r = await run({ takes: 1, stands: true, changes: true,
    reads: (n) => (n === 1 ? say(false, OWN)
      : n < 4 ? '{"words":"Fine by me."}' : say(true, OWN)) });
  await r.done;
  assert.equal(r.asks.length, 4);
  assert.equal(yes(r)[0].text, OWN);
});

test('the director\'s no holds against a reading that passes', async () => {
  const r = await run({ takes: 1, stands: true, changes: true,
    reads: () => say(false, OWN) });
  await assert.rejects(r.done, /is ruled "stands", not lifted/);
  assert.equal(r.talks()[0].notLifted, 'a finding is defect');
  assert.deepEqual(r.rows().map((x) => x.talk), [r.talks()[0].id]);
  const turns = r.talks()[0].turns;
  const ruled = turns.findIndex((x) => x.kind === 'ruling');
  assert.ok(ruled > 0);
  assert.ok(!turns.slice(0, ruled).some((x) => x.kind === 'confirm'));
});

test('a yes while its own faults stand is unclear', async () => {
  const r = await run({ takes: 99, stands: true, changes: true,
    reads: () => say(true, 'Take it.') });
  await assert.rejects(r.done, /not confirmed/);
});

test('a silent director is asked three times over all runs', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-silent-'));
  const silent = { takes: 1, stands: true, changes: true, dir,
    reads: () => 'I will look later.' };
  let asked = 0;
  for (let n = 0; n < 2; n += 1) {
    const r = await run(silent);
    await assert.rejects(r.done, /not confirmed/);
    asked += r.asks.length;
  }
  assert.equal(asked, 3);
});
