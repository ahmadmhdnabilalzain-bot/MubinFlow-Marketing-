// No floor talk is left open: the maker whose word is missing on a new
// piece is asked, three times at most, and what stays unanswered is held.
import 'tsx';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { held } from './lib/talk-ruling.mjs';
import { pointedReply, pointedText } from './lib/points-testkit.mjs';
import { pointed } from './lib/talk-door.mjs';

const { marketingTalkForced, marketingTalkJudged, marketingTalkOpen,
  marketingTalkUp } = await import(
  '../packages/engine/src/marketing/index.ts');

function floor(t, reply) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-open-'));
  t.after(() => fs.rmSync(dir, { recursive: true, force: true }));
  const shelf = talkShelf(dir);
  const asked = [];
  const seats = judgeSeats({ job: 'INT-x', ask: async (role, task) => {
    asked.push({ role, task });
    return pointedText(reply(task));
  } });
  const judge = (n, open, words, at = `2026-01-0${n}T00:00:00Z`) =>
    marketingTalkJudged(shelf, { id: 'f1', client: 'c',
    channel: 'floor-judge', opener: 'creative-director',
    answerer: 'web-developer', at, open, words,
    event: `the piece, round ${n}, was made` }, seats);
  return { judge, asked, shelf, seats };
}

test('a pass on a new piece with no maker words ends the talk',
  async (t) => {
    const s = floor(t, () => '{"words": "I opened up the layout."}');
    assert.equal((await s.judge(1, 'crowded', 'Too crowded.')).state,
      'open');
    const done = await s.judge(2, null, 'It breathes now.');
    assert.equal(done.state, 'confirmed');
    assert.equal(s.asked[0].role, 'web-developer');
    assert.match(s.asked[0].task, /round 2/);
    assert.deepEqual(done.turns.filter((x) => ['answer', 'confirm']
      .includes(x.kind)).map((x) => [x.by, x.text]),
    [['web-developer', 'I opened up the layout.'],
      ['creative-director', 'It breathes now.']]);
  });

/** `min` minutes after the second round. */
const after = (min) => new Date(Date.parse('2026-01-02T00:00:00Z')
  + min * 60_000).toISOString();
/** The clock's times: 10, 50, 300 and 360 minutes after each call. */
const DUE = [10, 60, 360, 720, 1080];

test('a silent maker is asked once a due time, never dropped', async (t) => {
  const s = floor(t, () => '');
  await s.judge(1, 'crowded', 'Too crowded.');
  await s.judge(2, null, 'It breathes now.');
  assert.equal(s.asked.length, 1, 'one asking a pass');
  let got;
  for (const [n, min] of DUE.entries()) {
    await s.judge(3, null, 'It breathes now.', after(min - 1));
    assert.equal(s.asked.length, n + 1, `not due at ${min - 1}`);
    got = await s.judge(3, null, 'It breathes now.', after(min));
    assert.equal(s.asked.length, n + 2, `due at ${min}`);
    // it shows as held from its third silence, and is still asked
    assert.equal(held(got), n >= 1, `at ${min}`);
  }
});

test('each asking is filed before it is made', async (t) => {
  const s = floor(t, () => { throw new Error('run died'); });
  await s.judge(1, 'crowded', 'Too crowded.');
  await assert.rejects(s.judge(2, null, 'Fine.'), /run died/);
  for (const [n, min] of DUE.entries()) {
    assert.equal((await s.shelf.get('f1')).calls.length, n + 1);
    await s.judge(3, null, 'Fine.', after(min - 1));
    assert.equal(s.asked.length, n + 1, `not due at ${min - 1}`);
    await assert.rejects(s.judge(3, null, 'Fine.', after(min)), /run died/);
    assert.equal(s.asked.length, n + 2, `due at ${min}`);
  }
});

test('a pass the judge gave no words on is held, not left open',
  async (t) => {
    const s = floor(t, () => '{"words": "I opened up the layout."}');
    await s.judge(1, 'crowded', 'Too crowded.');
    assert.ok(held(await s.judge(2, null, undefined)));
  });

test('a maker silent on a ruling is asked three times, then held',
  async (t) => {
    let takes = 0;
    const s = floor(t, (task) => {
      if (task.includes('did not agree')) {
        return '{"stands":false,"words":"Cut the second panel."}';
      }
      if (task.includes('work on it once more')) takes += 1;
      return task.includes('work on it once more') ? ''
        : '{"confirmed":true,"words":"I have it."}';
    });
    await s.judge(1, 'crowded', 'Too crowded.');
    let got;
    for (let n = 2; n < 7 && !(got && held(got)); n += 1) {
      s.shelf.put({ ...s.shelf.get('f1') });
      got = await marketingTalkJudged(s.shelf, { id: 'f1', client: 'c',
        channel: 'floor-judge', opener: 'creative-director',
        answerer: 'web-developer', at: `2026-01-0${n}T00:00:00Z`,
        open: 'crowded', words: 'Still crowded.', mended: `Take ${n}.` },
      s.seats);
    }
    assert.equal(takes, 3);
    assert.ok(held(got));
  });

test('the judge asked for its word on a pass closes the talk',
  async (t) => {
    const s = floor(t, (task) => (task.includes('said nothing')
      ? '{"confirmed":true,"words":"Closed: it breathes."}'
      : '{"words": "I opened up the layout."}'));
    await s.judge(1, 'crowded', 'Too crowded.');
    const got = await s.judge(2, null, undefined);
    assert.equal(got.state, 'confirmed');
    assert.equal(got.turns.at(-1).text, 'Closed: it breathes.');
  });

test('every tool that keeps a floor talk gives it a maker\'s seat', () => {
  const dirs = [import.meta.dirname, path.join(import.meta.dirname, 'lib')];
  const count = (s, part) => s.split(part).length - 1;
  const bare = dirs.flatMap((d) => fs.readdirSync(d)
    .filter((f) => f.endsWith('.mjs') && !f.endsWith('.test.mjs'))
    // the Arabic gate's talk is not the floor judge's
    .filter((f) => f !== 'arabic-gate.mjs')
    .filter((f) => {
      const s = fs.readFileSync(path.join(d, f), 'utf8');
      return count(s, 'talks: talkShelf(') > count(s, 'seats: judgeSeats(');
    }));
  assert.deepEqual(bare, []);
  assert.equal(typeof judgeSeats({ job: 'INT-x' }).answer, 'function');
});

test('a ruling through the tools door is filed with its points',
  async (t) => {
    const door = pointed(async (o) => ({ text: pointedReply(o.task,
      o.task.includes('did not agree')
        ? '{"stands":true,"words":"It stays as it is."}'
        : '{"confirmed":true,"words":"I have it."}') }));
    const s = floor(t, () => '');
    const seats = judgeSeats({ job: 'INT-x',
      ask: async (role, task) => (await door({ task })).text });
    s.shelf.put({ ...marketingTalkForced(marketingTalkOpen({ id: 'f2',
      client: 'c', channel: 'floor-judge', opener: 'creative-director',
      to: 'web-developer', question: 'Too crowded.' },
    '2026-01-01T00:00:00Z')) });
    const got = await marketingTalkUp(s.shelf.get('f2'), seats,
      () => '2026-01-02T00:00:00Z', s.shelf.put);
    assert.equal(got.state, 'confirmed');
    const filed = got.turns.filter((x) => x.kind === 'ruling'
      || x.kind === 'confirm');
    assert.equal(filed.length, 3);
    assert.ok(filed.every((x) => x.points));
  });
