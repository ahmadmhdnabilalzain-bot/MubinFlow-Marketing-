// The talk seats hand their calls on through helpers: each call that
// comes out the far end still names its channel. A helper that drops it
// fails here (the scan of written requests cannot see through them).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { unnamedProblem } from './lib/call-name.mjs';
import { bossTalk, channelSeat, received } from './lib/talk-seat.mjs';
import { doorSeats } from './lib/talk-seats.mjs';
import { judgeSeats } from './lib/talk-shelf.mjs';
import { contextDoors } from './lib/social-order-context.mjs';
import { barSayDoor } from './lib/film-bar-door.mjs';
import { liveAsk } from './lib/client-flow-commands.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'named-'));
const talk = (channel) => ({ channel, ruler: 'managing-director',
  question: 'q', answer: 'a', turns: [] });
const named = (request, channel) => {
  assert.equal(request.channel, channel);
  assert.equal(unnamedProblem(request), null);
};
/** A metered call that keeps what it was asked. */
function kept() {
  const calls = [];
  return { calls, ask: async (q) => {
    calls.push(q);
    return { text: '{"settled":true,"words":"Taken."}', costUsd: 0 };
  } };
}

test('a receipt, a ruling and its confirmations name the talk', async () => {
  const { calls, ask } = kept();
  const seat = channelSeat(ask, 'claude-sonnet-5-6');
  const say = (_role, _step, task, channel) => seat(task, channel);
  await received([], { prefix: 'direction/x', channel: 'direction',
    maker: 'copywriter', director: 'creative-director', say,
    material: () => 'm', redo: async () => {} });
  const t = talk('stranger-buyer');
  await bossTalk(say).rule(t);
  await bossTalk(say).have('copywriter', t);
  assert.equal(calls.length, 3);
  named(calls[0], 'direction');
  named(calls[1], 'stranger-buyer');
  named(calls[2], 'stranger-buyer');
});

test('the shared door seats and the judge seats pass the name', async () => {
  const { calls, ask } = kept();
  const seats = doorSeats(ask);
  await seats.rule(talk('picture-judge'));
  await seats.have('copywriter', talk('picture-judge'));
  calls.forEach((q) => named(q, 'picture-judge'));
  const got = [];
  const judge = judgeSeats({ job: 'INT-x', ask: async (_r, _t, channel) => (
    got.push(channel), 'ok') });
  await judge.rule(talk('media-review'));
  await judge.have('copywriter', talk('media-review'));
  assert.deepEqual(got, ['media-review', 'media-review']);
});

test('an order seat is handed the channel of its talk', async () => {
  const got = [];
  const base = tmp();
  const { talkSay } = contextDoors({ base, jobsRoot: path.join(base, 'j'),
    job: () => 'INT-x', given: {},
    plainBrief: async () => ({}), talkSeat: async (_task, channel) => got.push(
      channel) });
  await talkSay('c', 'o')('copywriter', 'rule', 't', 'stranger-buyer');
  assert.deepEqual(got, ['stranger-buyer']);
});

test('the film bar talk and the client talk keep the name', async () => {
  const { calls, ask } = kept();
  const root = tmp();
  await barSayDoor({ job: 'INT-x', root, model: 'claude-sonnet-5-6', ask })(
    'managing-director', 'rule', 't');
  named(calls[0], 'film-bar');
  const live = liveAsk('INT-x', 'social-content', ask);
  await live({ seat: 'account-manager', system: 's', task: 't',
    channel: 'read-back' });
  named(calls[1], 'read-back');
  await live({ seat: 'account-manager', system: 's', task: 't',
    work: 'client-brief' });
  assert.equal(calls.at(-1).work, 'client-brief');
  assert.equal(unnamedProblem(calls.at(-1)), null);
});
