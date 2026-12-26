// One talk, one row (LEDGER 5dp): a second road naming the job, or the
// seat that owes the answer changing, moves the row; closing leaves none.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { rowClosed, talkRow } from './lib/talk-row.mjs';
import { atHome, fromList } from './lib/talk-home.mjs';

const talkOf = () => ({ id: 'bar/a', channel: 'bar-compare', turns: [],
  to: 'film-producer', ruler: 'managing-director', opener: 'x',
  state: 'open' });

const filedAs = (talk, order, job) => {
  const talks = atHome([talk], { on: order, job });
  fromList(talks, talk);
  talkRow(talk);
};

test('the row follows the job and who owes; closing leaves none', () => {
  const order = {};
  const talk = talkOf();
  filedAs(talk, order, 'o-1');
  talk.turns.push({ kind: 'ruling', by: 'managing-director', text: 'No.' });
  filedAs(talk, order, 'J1');
  assert.deepEqual(order.approvals.map((r) => [r.order, r.seat]),
    [['J1', 'film-producer']]);
  assert.equal(rowClosed(talk), true);
  assert.deepEqual(order.approvals, []);
});

test('a held chat reply files where its job is; a jobless one throws', () => {
  process.env.MF_JOBS_ROOT = fs.mkdtempSync(path.join(os.tmpdir(), 'team-'));
  const chat = { ...talkOf(), id: 'J2/reply', channel: 'chat-reply' };
  assert.throws(() => talkRow({ ...chat }), /tells nobody/);
  const order = {};
  filedAs(chat, order, 'J2');
  assert.deepEqual(order.approvals.map((r) => [r.order, r.matter]),
    [['J2', 'J2/reply']]);
});
