// The engine reads the declared outcomes of an act on a ruling: each has
// its own consequence, and none is taken for another (talk-outcome.mjs).
import 'tsx';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { acted, cannotSay, later, nobodyToAct, noneLeft, sameWork }
  from './lib/talk-outcome.mjs';
import { atHome } from './lib/talk-home.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { settle } from './lib/talks.mjs';
import { onNewWork } from './lib/talk-ruling.mjs';
import { noteLine } from './lib/usage-watch.mjs';
import { askerCheck, checked } from './lib/talk-seat.mjs';

const at = () => '2026-12-01T08:00:00.000Z';

/** A talk ruled against, with `act` as its maker's. */
const specFor = (act) => ({ id: 'job-1/made', channel: 'make-judge',
  opener: 'quality-reviewer', answerer: 'generation-specialist',
  about: 'the handle is bent', answer: 'It is straight.',
  material: () => 'the sheet',
  read: async () => ({ settled: false, words: 'Still bent.' }),
  again: async () => 'It is straight.',
  rule: async () => '{"stands":false,"words":"Draw it straight."}',
  have: async () => '{"confirmed":true,"words":"I have it."}',
  act });

/** One talk ruled against, whose maker's act answers `said`. */
async function run(said, talks = [], now = at) {
  // a held talk names its job: the door files there
  atHome(talks, { on: { approvals: [] }, job: 'INT-1' });
  const seen = { acts: 0 };
  const spec = specFor(Object.assign(async () => {
    seen.acts += 1;
    return said;
  }, { counted: true }));
  const talk = await settle(talks, spec, now);
  const order = { approvals: [] };
  await unfinished({ talks, order: 'INT-1', matter: 'job-1', on: order,
    of: () => true }).catch((e) => {
    if (e.name !== 'TalkHeld') throw e;
  });
  return { talk, talks, seen, rows: order.approvals };
}

test('acted: filed, no row', async () => {
  const { talk, rows } = await run(acted({ event: 'New work came.' }));
  assert.ok(talk.acted);
  assert.deepEqual(rows, []);
});

test('acted with no new piece named is a fault', async () => {
  await assert.rejects(run(acted()), /no new piece/);
});

test('same work: one try used, asked once more, then held', async () => {
  const said = sameWork('the same bytes came');
  const first = await run(said);
  assert.equal(first.seen.acts, 1);
  assert.equal(first.talk.acted, undefined);
  const next = await run(said, first.talks);
  assert.equal(next.seen.acts, 1, 'the maker is asked once more');
  assert.equal(next.rows.length, 1);
  assert.match(next.rows[0].why, /same bytes/);
  const last = await run(said, next.talks);
  assert.equal(last.seen.acts, 0, 'two tries, never a third');
  assert.equal(last.rows.length, 1);
});

for (const [name, said, why, seat] of [
  ['cannot say', cannotSay('the look cannot be compared'), /compared/],
  ['nobody to act', nobodyToAct('a video editor'), /video editor/,
    'account-manager'],
  ['none left', noneLeft('both makes are used'), /both makes/],
]) {
  test(`${name}: held at once, one row with why`, async () => {
    const first = await run(said);
    assert.equal(first.seen.acts, 1);
    assert.equal(first.talk.acted, undefined);
    assert.equal(first.rows.length, 1);
    assert.match(first.rows[0].why, why);
    if (seat) assert.equal(first.rows[0].seat, seat);
    const next = await run(said, first.talks);
    assert.equal(next.seen.acts, 0, 'nothing more is asked');
    assert.equal(next.rows.length, 1);
  });
}

test('later: not counted, asked again only from its time', async () => {
  const said = later('the maker is away', '2026-12-01T09:00:00.000Z');
  const first = await run(said);
  assert.deepEqual(first.rows, []);
  const early = await run(said, first.talks,
    () => '2026-12-01T08:30:00.000Z');
  assert.equal(early.seen.acts, 0);
  const due = await run(acted({ words: 'Done.' }), first.talks,
    () => '2026-12-01T09:00:00.000Z');
  assert.equal(due.seen.acts, 1);
  assert.ok(due.talk.acted);
});

test('an unknown outcome is a fault', async () => {
  await assert.rejects(run({ outcome: 'maybe' }), /unknown outcome/);
});

test('the one who asked is silent on the new work: after four whole waits '
  + 'the manager reads it, and nothing is made again', async () => {
  let ruledYet = false;
  const seen = { asks: 0, makes: 0 };
  const start = Date.parse(at());
  const talks = atHome([], { on: { approvals: [] }, job: 'INT-1' });
  const act = checked(onNewWork(() => seen.makes, async () => {
    seen.makes += 1;
  }), async (t) => askerCheck(t, async () => {
    seen.asks += 1;
    return '';
  }, { work: 'the new picture' }));
  const spec = { id: 'job-1/made', channel: 'make-judge',
    opener: 'quality-reviewer', answerer: 'generation-specialist',
    about: 'the handle is bent', answer: 'It is straight.',
    material: () => 'the sheet',
    read: async () => ({ settled: false, words: 'Still bent.' }),
    again: async () => 'It is straight.',
    rule: async () => {
      if (ruledYet) {
        seen.read = (seen.read ?? 0) + 1;
        return '{"takeBack":true,"words":"It is straight now."}';
      }
      ruledYet = true;
      return '{"stands":false,"words":"Draw it straight."}';
    },
    have: async () => '{"confirmed":true,"words":"I have it."}', act };
  const asked = [];
  for (let m = 0; m <= 48 * 60; m += 10) {
    const was = seen.asks;
    await settle(talks, spec,
      () => new Date(start + m * 60_000).toISOString());
    if (seen.asks > was) asked.push(m);
    // the last minute before the manager reads
    if (m === 710) {
      const order = { approvals: [] };
      await assert.rejects(unfinished({ talks, order: 'INT-1',
        matter: 'job-1', on: order, of: () => true,
        at: () => new Date(start + m * 60_000).toISOString() }),
      { name: 'TalkHeld' });
      assert.equal(order.approvals.length, 1, 'one row while unread');
      assert.equal(talks[0].acted, undefined, 'unread is never passed');
      // a door that names no time, and seats no asker, loses no row
      const bare = { approvals: [] };
      await unfinished({ talks: structuredClone(talks), order: 'INT-1',
        matter: 'job-1', on: bare, of: () => true });
      assert.equal(bare.approvals.length, 1, 'the row stays');
    }
  }
  assert.ok(ruledYet);
  assert.equal(seen.makes, 1, 'nothing is bought again');
  assert.deepEqual(asked, [0, 10, 60, 360], 'the four whole waits');
  assert.equal(seen.read, 1);
  assert.ok(talks[0].acted, 'the work is read');
});

for (const [name, paid, asked] of [
  // the clock's times; the last asking answers
  ['an unpaid make that throws is no try, asked on the clock', false,
    [0, 10, 60, 360, 720]],
  ['a paid make sent and broken is a try, two and no more', true, [0, 10]],
]) {
  test(name, async () => {
    const start = Date.parse(at());
    const talks = atHome([], { on: { approvals: [] }, job: 'INT-1' });
    const times = [];
    let down = true;
    let made = 0;
    let rows = 0;
    const act = onNewWork(() => made, async () => {
      times.push(minute);
      if (paid) noteLine({ callId: `c${times.length}`, provider: 'fal' });
      if (down) throw new Error('the maker is away');
      made += 1;
    });
    let minute = 0;
    for (minute = 0; minute <= 800; minute += 10) {
      down = minute < 720;
      const now = () => new Date(start + minute * 60_000).toISOString();
      await settle(talks, { ...specFor(act) }, now).catch((e) => {
        if (!/maker is away/.test(e.message)) throw e;
      });
      const order = { approvals: [] };
      await unfinished({ talks: structuredClone(talks), order: 'INT-1',
        matter: 'job-1', on: order, of: () => true, at: now })
        .catch((e) => { if (e.name !== 'TalkHeld') throw e; });
      rows = Math.max(rows, order.approvals.length);
    }
    assert.deepEqual(times, asked);
    assert.equal(rows, 1);
    assert.equal(Boolean(talks[0].acted), !paid);
  });
}
