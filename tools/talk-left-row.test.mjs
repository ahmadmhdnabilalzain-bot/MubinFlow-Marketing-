// A run that ends with a talk open and its seat not yet due leaves one
// row for the clock, on every channel and every door. Nothing is asked
// before its time, and the row goes when the talk closes.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import * as r from '../packages/engine/src/marketing/index.ts';
import { MARKETING_TALK_CHANNELS }
  from '../packages/contract/src/marketing-consult.ts';
import { askUntil } from './lib/talk-ask.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';
import { talkRow } from './lib/talk-row.mjs';
import { LATER, settle } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';

const T0 = Date.parse('2027-01-01T09:00:00.000Z');
const iso = (min) => new Date(T0 + min * 60_000).toISOString();
const ASKER = 'quality-reviewer', MAKER = 'generation-specialist';

/** An answered talk whose asker's one call has just failed. */
function left(channel) {
  const open = r.marketingTalkOpen({ id: 'o1:piece', client: 'demo',
    channel, opener: ASKER, to: MAKER, question: 'Too cold.' }, iso(0));
  const said = r.marketingTalkAnswer(open, MAKER, 'Warmer now.', iso(0));
  assert.ok(said.ok, said.why);
  return r.marketingTalkCallEnded(r.marketingTalkCalled(said.talk, ASKER,
    'confirm', iso(0)), ASKER, 'failed');
}

/** The asker's word, asked through the talk's own clock. */
const asker = (seen, save) => async (t) => {
  const got = await askUntil(t, t.asker, () => {
    seen.calls += 1;
    return 'Yes.';
  }, (words) => ({ words }), save);
  return !got || got === LATER ? LATER
    : { settled: true, words: got.words };
};

const DOORS = {
  settle: (talks, file, seen, min) => settle(talks, { id: talks[0].id,
    channel: talks[0].channel, opener: ASKER, answerer: MAKER,
    about: 'Too cold.', read: asker(seen), again: async () => LATER,
    save: () => {} }, () => iso(min)),
  unfinished: (talks, file, seen, min) => unfinished({ talks, file,
    order: 'o1', matter: 'piece', at: () => iso(min),
    material: () => 'The piece.', save: () => {},
    confirm: async () => {
      seen.calls += 1;
      return { words: 'Yes.', confirmed: true };
    } }),
};

function place(channel) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'left-row-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'o1',
    approvals: [] }));
  const talks = [left(channel)];
  // the door files where the road's rows lie
  atHome(talks, { rows: file, job: 'o1' });
  fromList(talks, talks[0]);
  return { file, talks };
}

const rows = (file) => {
  const held = path.join(path.dirname(file), 'held.json');
  return [file, held].flatMap((f) => {
    if (!fs.existsSync(f)) return [];
    const got = JSON.parse(fs.readFileSync(f, 'utf8'));
    return (got.approvals ?? got).filter((x) => x.kind === 'held');
  });
};

test('a next-run road keeps the row while only the clock moves it', () => {
  const { file, talks } = place('make-judge');
  talkRow(talks[0], { nextRun: true, clock: true });
  assert.equal(rows(file).length, 1);
});

test('a waiting talk with no job to file in ends the run quietly',
  async (t) => {
    t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
    const talks = [left('consult')];
    await DOORS.settle(talks, '', { calls: 0 }, 1);
    assert.equal(talks[0].state, 'answered');
  });

test('a held throw keeps the clock mark the run had set', () => {
  const { file, talks } = place('consult');
  talkRow(talks[0], { clock: true });
  fromList(talks, talks[0]);
  talkRow(talks[0]);
  assert.equal(rows(file)[0].clock, true);
});

for (const channel of MARKETING_TALK_CHANNELS) {
  test(`engine, ${channel}: the clock has an open talk`, () => {
    assert.equal(r.marketingTalkWakeAt(left(channel)), iso(10));
  });
  for (const [door, run] of Object.entries(DOORS)) {
    test(`${door}, ${channel}: one row while the seat waits`, async (t) => {
      t.mock.timers.enable({ apis: ['Date'], now: T0 + 60_000 });
      const { file, talks } = place(channel);
      const seen = { calls: 0 };
      for (const min of [1, 2]) {
        t.mock.timers.setTime(T0 + min * 60_000);
        await run(talks, file, seen, min).catch((e) => {
          if (e.name !== 'TalkHeld') throw e;
        });
        assert.equal(seen.calls, 0, 'asked before its time');
        assert.equal(rows(file).length, 1, 'one row');
        assert.equal(rows(file)[0].clock, true, 'the clock comes back');
      }
      t.mock.timers.setTime(T0 + 11 * 60_000);
      await run(talks, file, seen, 11).catch((e) => {
        if (e.name !== 'TalkHeld') throw e;
      });
      assert.equal(seen.calls, 1);
      assert.equal(talks[0].state, 'confirmed');
      assert.deepEqual(rows(file), []);
    });
  }
}
