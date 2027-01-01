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

async function run({ takes, stands, changes, spaced, reads: answer, sees,
  mended = [], dir = fs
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
    mended.push(was.caption.en);
    return { ...was, caption: { en: `${was.caption.en} Six.` } };
  };
  const { designed } = judgingDoors({ dir: () => dir, jobOf: () => 'J-1',
    talksOf,
    sidecar: () => path.join(dir, 'none.json'), filed: () => {},
    briefOf: async () => BRIEF, brandFor: async () => ({}),
    buyer: async (q) => {
      paid.push('buyer');
      return reading(sees ? sees(q.w) : reads++ >= takes);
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
        return answer ? answer(asks.length, task) : say(reads > takes, OWN);
      }
      // the director takes the piece made on the ruling
      if (step === 'confirm') return '{"settled":true,"words":"I take it."}';
      return step === 'have' ? had('I have the ruling.')
        : ruled('Name the hour.', stands);
    },
  });
  const done = designed('c', 'o', PIECE, '', 'p1', '', true);
  const rows = () => openRows(path.join(dir, 'order.json'));
  return { done, orders, paid, asks, rows,
    talksFile: path.join(dir, 'talks.json'), talks: () => talksOf().talks };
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

/** Runs at 0, 10 and 60 minutes, the times a silent director is due,
 * until one is done:
 * { asks } counts them all, { last } is the last run. */
async function onTheClock(t, how) {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-clock-'));
  const got = { asks: 0, per: [] };
  for (const wait of [0, 10, 50]) {
    t.mock.timers.tick(wait * 60_000);
    got.last = await run({ ...how, dir,
      reads: () => how.reads(got.asks += 1) });
    got.end = await got.last.done.then(() => undefined, (e) => e);
    got.per.push(got.last.asks.length);
    if (!got.end) break;
  }
  return got;
}

const yes = (r) => r.talks()[0].turns.filter((x) => x.kind === 'confirm'
  && x.by === 'creative-director');

test('a director who says no in words is not filed as a yes', async (t) => {
  const got = await onTheClock(t, { takes: 1, stands: true, changes: true,
    reads: (n) => (n === 1 ? say(false, OWN)
      : 'No. I do not take this version.') });
  assert.match(got.end.message, /not confirmed/);
  // the first no and one ask of the new piece, then one a due time
  assert.deepEqual(got.per, [2, 1, 1]);
  assert.equal(yes(got.last).length, 0);
});

test('an answer with no confirmed field is asked again', async (t) => {
  const got = await onTheClock(t, { takes: 1, stands: true, changes: true,
    reads: (n) => (n === 2 ? '{"words":"Fine by me."}'
      : n < 4 ? say(false, `${OWN} (${n})`) : say(true, OWN)) });
  assert.equal(got.end, undefined);
  // not a yes: asked again at the next due time
  assert.deepEqual(got.per, [2, 2]);
  assert.equal(yes(got.last)[0].text, OWN);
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

test('a silent director is asked once at each due time', async (t) => {
  const got = await onTheClock(t, { takes: 1, stands: true, changes: true,
    reads: () => 'I will look later.' });
  assert.match(got.end.message, /not confirmed/);
  assert.deepEqual(got.per, [1, 1, 1]);
  const again = await run({ takes: 1, stands: true, changes: true,
    dir: path.dirname(got.last.talksFile), reads: () => 'later' });
  await assert.rejects(again.done, /not confirmed/);
  assert.equal(again.asks.length, 0, 'not due yet: not asked');
});

test('a mend the director has not read yet is what the next run shows',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-unread-'));
    const mended = [];
    const how = { takes: 0, stands: true, changes: true, dir, mended,
      sees: (w) => w.caption.en.includes('Six.'),
      // silent on the mended version, so it waits for its next time
      reads: (n, task) => (n === 2 ? 'I will look later.'
        : say(task.includes('Six.'), OWN)) };
    let asks = 0;
    const reads = (_n, task) => how.reads(asks += 1, task);
    const first = await run({ ...how, reads });
    await assert.rejects(first.done, /not confirmed/);
    assert.equal(mended.length, 1);
    t.mock.timers.tick(10 * 60_000);
    const got = await (await run({ ...how, reads })).done;
    assert.equal(mended.length, 1, 'no second mend of the old words');
    assert.equal(asks, 3, 'the director reads the mend before it goes');
    assert.equal(got.caption.en, 'Loaves are at your door by six. Six.');
  });

test('a changed piece handed in never meets an old mend', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'reader-new-'));
  const how = { takes: 0, stands: true, changes: true, dir,
    sees: () => false, reads: () => say(false, OWN) };
  await assert.rejects((await run(how)).done);
  const kept = fs.readdirSync(dir).filter((f) => f.endsWith('.unread.json'));
  assert.equal(kept.length, 1);
  const filed = JSON.parse(fs.readFileSync(path.join(dir, kept[0])));
  assert.match(filed.cur.caption.en, /Six\./);
  assert.ok(filed.from, 'filed against the piece that was handed in');
});
