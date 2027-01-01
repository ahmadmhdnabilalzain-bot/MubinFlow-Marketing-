// No channel files a turn without its points (org/talk-channels.json,
// tools road): a turn code writes is put to its author seat first.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { holes } from './lib/talk-content.mjs';
import { pointsFor } from './lib/points-testkit.mjs';
import { filedWhole, kindOf, seatForPoints }
  from './lib/talk-points.mjs';
import { settle, talkProblems, talksAt } from './lib/talks.mjs';

const channels = JSON.parse(fs.readFileSync(new URL(
  '../org/talk-channels.json', import.meta.url), 'utf8')).channels
  .filter((c) => c.road === 'tools');

const spec = (channel, asked) => ({ id: `t/${channel}`, channel,
  opener: 'creative-director', answerer: 'copywriter',
  about: 'the headline', answer: 'it stays as it is',
  read: async () => ({ settled: true, words: 'taken as it is' }),
  asked });

const bareTurns = (t) => t.turns.filter((x, i) => x.kind !== 'event'
  && holes(kindOf(t, x, i), x.points ?? {}).length);

const run = async (channel, seat) => {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'points-'));
  process.env.MF_JOBS_ROOT = root;
  const { talks } = talksAt(path.join(root, 'j1', 'talks.json'));
  const back = seatForPoints(seat);
  try { await settle(talks, spec(channel)); } finally {
    seatForPoints(back);
  }
  return talks[0];
};

test('no channel files a turn without points', async () => {
  const red = [];
  for (const c of channels) {
    const asked = [];
    const t = await run(c.id, async (q) => {
      asked.push(q.agent);
      return { text: JSON.stringify(pointsFor(q.kind)) };
    });
    if (bareTurns(t).length || t.state !== 'confirmed') red.push(c.id);
    // the authors, turn by turn: each was asked for its own
    assert.deepEqual(asked, t.turns.filter((x) => x.kind !== 'event')
      .map((x) => x.by), c.id);
  }
  assert.deepEqual(red, []);
});

test('planted fault: a seat that gives no points files no turn', async () => {
  let asked = 0;
  const t = await run('loop-review', async () => {
    asked += 1;
    return { text: '{}' };
  });
  // rule (a): one asking a pass; the clock asks again
  assert.equal(asked, 1);
  assert.deepEqual(bareTurns(t), []);
  assert.equal(t.turns.some((x) => x.kind !== 'event'), false);
  const held = t.turns.at(-1);
  assert.equal(held.silent, true);
  assert.match(held.text, /^creative-director left out: /);
  assert.match(talkProblems([t])[0], /creative-director left out/);
});

test('a point the seat leaves out goes back to it', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const tasks = [];
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'points-'));
  process.env.MF_JOBS_ROOT = root;
  const { talks } = talksAt(path.join(root, 'j1', 'talks.json'));
  const back = seatForPoints(async (q) => {
    tasks.push(q.task);
    const all = pointsFor(q.kind);
    if (tasks.length === 1) delete all.done;
    return { text: JSON.stringify(all) };
  });
  // what was not filed, its seat says again
  const said = { ...spec('loop-review'),
    again: async () => 'it stays as it is' };
  try {
    await settle(talks, said);
    assert.equal(tasks.length, 1);
    assert.match(talkProblems(talks)[0], /how both will know it is done/);
    // rule (b): the seat is asked again when due, told what it left out
    t.mock.timers.tick(11 * 60_000);
    await settle(talks, said);
  } finally {
    seatForPoints(back);
  }
  assert.match(tasks[0], /the headline/);
  assert.match(tasks[1], /how both will know it is done\./);
  assert.match(tasks[2], /it stays as it is/);
  assert.equal(talks[0].state, 'confirmed');
  assert.deepEqual(bareTurns(talks[0]), []);
});

test('what code holds is not asked for', async () => {
  const tasks = [];
  const t = await run('loop-review', async (q) => {
    tasks.push(q.task);
    return { text: JSON.stringify(pointsFor(q.kind)) };
  });
  assert.doesNotMatch(tasks[0], /^- piece:/m);
  assert.match(t.turns[0].points.piece, /client us.*t\/loop-review/);
});

test('a road that writes a turn itself files it whole, or not', async () => {
  const before = { id: 't/x', channel: 'contact-check', client: 'us',
    asker: 'creative-director', to: 'copywriter', question: 'the page',
    state: 'open', turns: [] };
  const turn = { by: 'copywriter', kind: 'answer', text: 'as it is',
    at: '2026-12-31T00:00:00Z' };
  const whole = await filedWhole({ ...before, turns: [{ ...turn }] }, before);
  assert.deepEqual(bareTurns(whole), []);
  const back = seatForPoints(async () => ({ text: '{}' }));
  const t = await filedWhole({ ...before, state: 'answered',
    turns: [{ ...turn }] }, before);
  seatForPoints(back);
  assert.equal(t.state, 'open');
  assert.match(t.turns.at(-1).text, /^copywriter left out: /);
  assert.equal(t.turns.length, 1);
});

test('every road that writes a turn itself files it through the rule', () => {
  const wrote = /kind: '(ask|answer|confirm|again|ruling)', text|TalkOpen\(/;
  const through = /filedWhole|pointTurns|settle\(|talk-superseded/;
  const lib = new URL('./lib/', import.meta.url);
  const red = channels.flatMap((c) => c.sites)
    .filter((f) => f.startsWith('tools/lib/'))
    .filter((f) => {
      const text = fs.readFileSync(new URL(f.slice(10), lib), 'utf8');
      return wrote.test(text) && !through.test(text);
    });
  assert.deepEqual(red, []);
});
