// The judges' talk (floor, effects, scenes, mockups): a manager's ruling
// against the piece is filed with its flag and holds the work.
import test from 'node:test';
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
    talk = await marketingTalkJudged(shelf, { id: 'f1', client: 'c',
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
    const run = (n) => marketingTalkJudged(shelf, { id: 'f2', client: 'c',
      channel: 'floor-judge', opener: 'creative-director',
      answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
      open: 'Still crowded.', words: 'Still crowded.',
      mended: n > 1 ? 'I moved it.' : undefined }, seats);
    const no = /did not say the work stands or not/;
    await assert.rejects(async () => {
      for (let n = 1; n <= 4; n += 1) await run(n);
    }, no);
    // one call of a seat a pass: a vague ruling goes back on the next
    assert.equal(asked.length, 1);
    await assert.rejects(run(5), no);
    assert.equal(asked.length, 2);
    // two vague ones: it waits for a person, and no more is bought
    for (let n = 6; n <= 8; n += 1) await assert.rejects(run(n), no);
    assert.equal(asked.length, 2);
    assert.doesNotMatch(asked[0], /two sentences/);
    assert.ok(marketingTalkHeld([await shelf.get('f2')]));
  });

const judged = (shelf, seats, n) => marketingTalkJudged(shelf, { id: 'f3',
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
    // one call of a side a pass: held once its third is spent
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

test('a silent side comes back by itself: asked again at its own times, '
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
  const at = (min) => new Date(Date.UTC(2026, 0, 4, 0, min)).toISOString();
  const run = (time, n = 4) => marketingTalkJudged(shelf, { id: 'f4',
    client: 'c', channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at: time, open: 'Still crowded.',
    words: 'Still crowded.', mended: n > 1 ? 'I moved it.' : undefined },
  seats);
  for (let n = 1; n <= 3; n += 1) await run(`2026-01-0${n}T00:00:00Z`, n);
  // asked at 0, 10 and 60 minutes, then held; next due at 360
  for (const min of [0, 10]) assert.ok(!held(await run(at(min))));
  assert.ok(held(await run(at(60))));
  const before = { ...made };
  answer = had;
  assert.ok(held(await run(at(359))));
  assert.deepEqual(made, before, 'not due: nobody asked');
  const talk = await run(at(360));
  assert.equal(talk.state, 'confirmed');
  assert.ok(!held(talk));
  assert.equal(made.ruling, before.ruling, 'no second ruling');
  // the maker's confirmation was its fourth call: the next is 360 on
  assert.equal(made.take, 0);
  await run(at(719));
  assert.equal(made.take, 0, 'not due yet');
  await run(at(720));
  assert.equal(made.take, 1);
});
