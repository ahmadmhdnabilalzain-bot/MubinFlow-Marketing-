// The judges' talk (floor, effects, scenes, mockups): a manager's ruling
// against the piece is filed with its flag and holds the work.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { held, reopen } from './lib/talk-ruling.mjs';
import { marketingTalkHeld, marketingTalkJudged }
  from '../packages/engine/src/marketing/talk-verdict.ts';

// each pass is its own time, and calls are stamped by the process's clock
mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-01-01') });
const pass = (shelf, v, seats) => {
  mock.timers.setTime(Date.parse(v.at));
  return marketingTalkJudged(shelf, v, seats);
};

const ruled = pointedText(JSON.stringify({ stands: false,
  words: 'Cut the second panel.' }));
const had = pointedText(JSON.stringify({ confirmed: true,
  words: 'I have it.' }));
const takes = JSON.stringify({ takes: true, words: 'I will cut it.' });

test('a ruling that the piece does not stand holds it', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-ruled-'));
  const shelf = talkShelf(dir);
  const seats = judgeSeats({ job: 'INT-x', ask: async (role, task) =>
    (/"confirmed"/.test(task) ? had : ruled) });
  let talk;
  // handed over, then refused three times: the manager rules
  for (let n = 1; n <= 4; n += 1) {
    talk = await pass(shelf, { id: 'f1', client: 'c',
      channel: 'floor-judge', opener: 'creative-director',
      answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
      open: 'Still crowded.', words: 'Still crowded.',
      mended: n > 1 ? 'I moved it.' : undefined }, seats);
  }
  assert.equal(talk.turns.some((x) => x.kind === 'ruling'), true);
  assert.equal(talk.stands, false, 'the flag the manager gave');
  assert.ok(marketingTalkHeld([talk]), 'the piece is held');
});

test('a ruling with no flag is asked twice, then the piece stays held',
  async () => {
    const shelf = talkShelf(fs.mkdtempSync(path.join(os.tmpdir(), 'shelf-')));
    const asked = [];
    const seats = judgeSeats({ job: 'INT-x', ask: async (_, task) => {
      asked.push(task);
      return 'Cut the second panel.';
    } });
    const run = (n) => pass(shelf, { id: 'f2', client: 'c',
      channel: 'floor-judge', opener: 'creative-director',
      answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
      open: 'Still crowded.', words: 'Still crowded.',
      mended: n > 1 ? 'I moved it.' : undefined }, seats);
    for (let n = 1; n <= 3; n += 1) await run(n);
    // asked once a pass: the second asking is the next pass's
    for (const n of [4, 5]) {
      await assert.rejects(run(n), /did not say the work stands or not/);
      assert.equal(asked.length, n - 3);
    }
    assert.doesNotMatch(asked[0], /two sentences/);
    assert.ok(marketingTalkHeld([await shelf.get('f2')]));
  });

const judged = (shelf, seats, n) => pass(shelf, { id: 'f3',
  client: 'c', channel: 'floor-judge', opener: 'creative-director',
  answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
  open: 'Still crowded.', words: 'Still crowded.',
  mended: n > 1 ? 'I moved it.' : undefined }, seats);

for (const [name, reply] of [
  ['never confirms', JSON.stringify({ confirmed: false, words: 'Why?' })],
  ['says nothing', ''],
]) {
  test(`a side that ${name} is held, and a release opens it`, async () => {
    const shelf = talkShelf(fs.mkdtempSync(path.join(os.tmpdir(), 'end-')));
    let answer = reply;
    let asked = 0;
    const seats = judgeSeats({ job: 'INT-x', ask: async (_, task) => {
      if (/"takes"/.test(task)) return takes;
      if (!/"confirmed"/.test(task)) return ruled;
      asked += 1;
      return answer;
    } });
    let talk;
    // ruled on the fourth pass, then one asking a pass: held on the third
    for (let n = 1; n <= 6; n += 1) talk = await judged(shelf, seats, n);
    assert.ok(held(talk), 'held, so its row is filed');
    const before = asked;
    await judged(shelf, seats, 6);
    assert.equal(asked, before, 'a held talk asks nobody');
    shelf.put(reopen(talk, 'Look again.'));
    answer = had;
    talk = await judged(shelf, seats, 7);
    assert.equal(talk.state, 'confirmed');
    assert.ok(!held(talk));
  });
}

test('a silent side comes back by itself: asked again after 10 minutes, '
  + 'and the work goes on with nothing made twice', async () => {
  const shelf = talkShelf(fs.mkdtempSync(path.join(os.tmpdir(), 'back-')));
  const made = { ruling: 0, have: 0, take: 0 };
  let answer = '';
  const seats = judgeSeats({ job: 'INT-x', ask: async (_, task) => {
    if (/"takes"/.test(task)) { made.take += 1; return takes; }
    if (!/"confirmed"/.test(task)) { made.ruling += 1; return ruled; }
    made.have += 1;
    return answer;
  } });
  const at = (min) => `2026-01-04T00:${String(min).padStart(2, '0')}:00Z`;
  const run = (time, n = 4) => pass(shelf, { id: 'f4',
    client: 'c', channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: time, open: 'Still crowded.',
    words: 'Still crowded.', mended: n > 1 ? 'I moved it.' : undefined },
  seats);
  for (let n = 1; n <= 3; n += 1) await run(`2026-01-0${n}T00:00:00Z`, n);
  assert.ok(marketingTalkHeld([await run(at(0))]));
  const before = { ...made };
  answer = had;
  assert.ok(marketingTalkHeld([await run(at(9))]));
  assert.deepEqual(made, before, 'not due: nobody asked');
  const talk = await run(at(11));
  assert.equal(talk.state, 'confirmed');
  assert.ok(!held(talk));
  assert.equal(made.ruling, before.ruling, 'no second ruling');
  assert.equal(made.take, 1);
});
