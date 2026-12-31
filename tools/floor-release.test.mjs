// A held judge talk: the release asks, signs with a seat, and the row
// goes only on the yes. Beats file their row too.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { finish } from './floor-gate.mjs';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { holdRuled } from './lib/floor-hold.mjs';
import { holdJudged } from './lib/judge-held.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { openRows } from './lib/held-rows.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');
const { MarketingConsult } = await import(
  '../packages/contract/src/marketing-consult.ts');

const ruling = (_, task) => (/"confirmed"|"takes"/.test(task) ? ''
  : pointedText(JSON.stringify({ stands: false, words: 'Cut.' })));
const yes = (asked) => async (role, task) => {
  asked.push(task);
  return /"takes"/.test(task) ? '{"takes":true,"words":"Cutting."}'
    : pointedText('{"confirmed":true,"words":"I have it."}');
};

/** A judge talk on a shelf, both sides silent on the ruling. */
async function silent(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-rel-'));
  t.after(() => fs.rmSync(root, { recursive: true, force: true }));
  process.env.MF_JOBS_ROOT = root;
  const dir = path.join(root, 'internal', 'INT-x', 'floor');
  fs.mkdirSync(dir, { recursive: true });
  const order = path.join(root, 'internal', 'INT-x', 'order.json');
  const seats = judgeSeats({ job: 'INT-x', ask: async (...a) => ruling(...a) });
  let talk;
  for (let n = 1; n <= 4; n += 1) {
    talk = await marketingTalkJudged(talkShelf(dir), {
      id: 'floor:logo', client: 'mubinflow-floor', channel: 'floor-judge',
      opener: 'creative-director', answerer: 'web-developer',
      at: `2026-01-0${n}T00:00:00Z`, open: 'Still.', words: 'Still.',
      ...(n > 1 ? { mended: 'm' } : {}) }, seats);
  }
  return { root, dir, order, talk, out: path.join(dir, 'logo.verdict.json') };
}

async function floorRow(t) {
  const w = await silent(t);
  fs.writeFileSync(w.order, '{"jobNumber":"INT-x"}');
  fs.writeFileSync(w.out, JSON.stringify({ jobNumber: 'INT-x',
    orderFile: w.order, talk: w.talk }));
  holdRuled({ out: w.out, job: 'INT-x', kind: 'logo', subject: 'mark' },
    w.talk);
  return w;
}

test('a release asks the silent sides; the row goes on the yes', async (t) => {
  const w = await floorRow(t);
  const [row] = openRows(w.order, 'INT-x');
  assert.equal(row.clock, true);
  const asked = [];
  await releaseRow(w.order, 'INT-x', { matter: row.matter,
    words: 'Read it again.', by: 'account-manager' },
  judgeSeats({ job: 'INT-x', ask: yes(asked) }));
  const talk = talkShelf(w.dir).get('floor:logo');
  assert.ok(asked.length >= 2);
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.find((x) => x.released).by, 'account-manager');
  MarketingConsult.parse(talk);
  assert.deepEqual(openRows(w.order, 'INT-x'), []);
});

test('a release that is met with silence keeps the row', async (t) => {
  const w = await floorRow(t);
  await releaseRow(w.order, 'INT-x', { matter: 'floor:logo',
    words: 'Read it again.', by: 'account-manager' },
  judgeSeats({ job: 'INT-x', ask: async (...a) => ruling(...a) }));
  assert.equal(openRows(w.order, 'INT-x').length, 1);
});

test('the clock asks only what is missing: no words, no make', async (t) => {
  const w = await floorRow(t);
  const asked = [];
  // by the order's own clock, the way every row is woken
  await releaseRow(w.order, 'INT-x', { matter: 'floor:logo', words: '',
    by: 'clock', clock: true },
  judgeSeats({ job: 'INT-x', ask: yes(asked) }));
  assert.deepEqual(openRows(w.order, 'INT-x'), []);
  const talk = talkShelf(w.dir).get('floor:logo');
  assert.equal(talk.state, 'confirmed');
  assert.ok(!talk.turns.some((x) => x.released));
  assert.ok(!asked.some((task) => /"takes"/.test(task)));
  MarketingConsult.parse(talk);
});

test('a held beat talk files its row and a release reaches it', async (t) => {
  const w = await silent(t);
  holdJudged({ dir: w.dir, job: 'INT-x', kind: 'mockup', subject: 'phone' },
    w.talk);
  const [row] = openRows(w.order, 'INT-x');
  assert.equal(row.matter, 'floor:logo');
  assert.ok(fs.existsSync(row.verdict));
  await releaseRow(w.order, 'INT-x', { matter: row.matter,
    words: 'Read it again.', by: 'account-manager' },
  judgeSeats({ job: 'INT-x', ask: yes([]) }));
  assert.deepEqual(openRows(w.order, 'INT-x'), []);
});

test('the floor gate\'s own ending files the held row', async (t) => {
  const w = await silent(t);
  fs.writeFileSync(w.order, '{"jobNumber":"INT-x"}');
  const code = process.exitCode;
  finish({ out: w.out, job: 'INT-x', kind: 'logo', subject: 'mark' },
    { talk: w.talk, outcome: 'held', round: 4, summary: {}, falls: [],
      reskin: [] });
  process.exitCode = code;
  const [row] = openRows(w.order, 'INT-x');
  assert.equal(row.matter, 'floor:logo');
  assert.equal(row.verdict, w.out);
});
