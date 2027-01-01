// An answer that cannot be read whole is unusable: asked again saying why,
// on the clock, and never taken as a yes or as a no.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearly, Unclear } from './lib/approval-asks.mjs';
import { parseAnswer } from './lib/approval-seats.mjs';
import { LATER } from './lib/talks.mjs';
import { saidSettled } from './lib/talk-said.mjs';
import { workOf } from './lib/talk-take.mjs';

const YES = '{"takes":true,"words":"I redo it."}';
const NO = '{"takes":false,"words":"The brief forbids it."}';
const SILENT = { takes: false, words: '' };

test('a maker\'s report: only a whole yes or no is one', () => {
  assert.equal(workOf(YES).takes, true);
  assert.deepEqual(workOf(NO), { takes: false,
    words: 'The brief forbids it.' });
  for (const reply of [`Here is my answer: ${YES}`, `${YES}\n${NO}`, '',
    'I cannot do that.', '{"takes":"yes","words":"ok"}']) {
    assert.deepEqual(workOf(reply), SILENT, reply);
  }
});

/** Rule (c): the next asking is due by the seat's last call; age them. */
const due = (t) => t.calls.forEach((c) => {
  c.at = new Date(Date.parse(c.at) - 721 * 60000).toISOString();
});

/** An opener asked once a pass, answering `replies` in turn. */
async function opener(replies) {
  const t = { turns: [] };
  const asked = [];
  let got;
  for (let n = 0; n < replies.length; n += 1) {
    if (n) due(t);
    got = await saidSettled(t, 'creative-director', (why) => {
      asked.push(why);
      return replies[n];
    });
  }
  return { got, asked, t };
}

const SETTLED = '{"settled":false,"words":"The price is missing."}';

test('an unreadable "settled" is asked again saying why', async () => {
  const { got, asked } = await opener([`Sure: ${SETTLED}`, SETTLED]);
  assert.equal(got.settled, false);
  assert.equal(asked[0], '');
  assert.match(asked[1], /could not be read/);
});

test('three unreadable answers: held silent, no verdict', async () => {
  const two = `${SETTLED}\n${SETTLED}`;
  const { got, asked, t } = await opener([`Ok ${SETTLED}`, two, '']);
  assert.equal(got, LATER);
  assert.equal(asked.length, 3);
  assert.equal(t.turns.at(-1).silent, true);
});

test('an unreadable approval is asked again, then unclear', async () => {
  const seen = [];
  const run = { ask: async (i) => {
    seen.push(i.unreadable === true);
    return parseAnswer(seen.length === 2
      ? '{"verdict":"approve"}' : 'Fine: {"verdict":"approve"}');
  } };
  const ask = () => clearly(run, { seat: 's' }, (a) => Boolean(a.verdict));
  // rule (a): one call a pass; the next pass says why
  await assert.rejects(ask(), Unclear);
  run.unclear = new Map([['s', 'unreadable']]);
  assert.equal((await ask()).verdict, 'approve');
  assert.deepEqual(seen, [false, true]);
  const never = { ask: async () => parseAnswer('no') };
  await assert.rejects(clearly(never, { seat: 's' }, () => true), Unclear);
});
