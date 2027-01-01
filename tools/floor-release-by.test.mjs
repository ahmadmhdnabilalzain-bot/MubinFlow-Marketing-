// A floor talk that was released, or asked again, goes into the next
// verdict: the release is signed by a seat and the contract reads it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { judgeSeats, talkShelf } from './lib/talk-shelf.mjs';
import { pointedText } from './lib/points-testkit.mjs';
import { holdRuled, reopenFloor } from './lib/floor-hold.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const { marketingTalkJudged } = await import(
  '../packages/engine/src/marketing/talk-verdict.ts');
const { MarketingConsult } = await import(
  '../packages/contract/src/marketing-consult.ts');

const silent = async (_, task) => (/"confirmed"|"takes"/.test(task) ? ''
  : pointedText(JSON.stringify({ stands: false, words: 'Cut.' })));
const yes = async (_, task) => (/"takes"/.test(task)
  ? '{"takes":true,"words":"Cutting."}'
  : pointedText('{"confirmed":true,"words":"I have it."}'));
const seatsOf = (ask) => judgeSeats({ job: 'INT-x', ask });
/** What the verdict's reader sees of a tool's talk. */
const reads = (t) => MarketingConsult.parse(
  { ...t, channel: 'consult' });

async function world(t) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'floor-by-'));
  const had = process.env.MF_JOBS_ROOT;
  process.env.MF_JOBS_ROOT = root;
  t.after(() => {
    process.env.MF_JOBS_ROOT = had ?? '';
    fs.rmSync(root, { recursive: true, force: true });
  });
  const dir = path.join(root, 'internal', 'INT-x', 'floor');
  fs.mkdirSync(dir, { recursive: true });
  const order = path.join(root, 'internal', 'INT-x', 'order.json');
  fs.writeFileSync(order, '{"jobNumber":"INT-x"}');
  const judge = (n, seats) => marketingTalkJudged(talkShelf(dir), {
    id: 'floor:logo', client: 'mubinflow-floor', channel: 'floor-judge',
    opener: 'creative-director', answerer: 'web-developer',
    at: `2026-01-0${n}T00:00:00Z`, open: 'Still.', words: 'Still.',
    ...(n > 1 ? { mended: 'm' } : {}) }, seats);
  let talk;
  for (let n = 1; n <= 4; n += 1) talk = await judge(n, seatsOf(silent));
  const out = path.join(dir, 'v.json');
  fs.writeFileSync(out, JSON.stringify({ jobNumber: 'INT-x',
    orderFile: order, talk }));
  holdRuled({ out, job: 'INT-x', kind: 'logo', subject: 'mark' }, talk);
  return { dir, order, out, judge, shelf: talkShelf(dir) };
}

test('a release is signed by its seat and reads by the contract', async (t) => {
  const w = await world(t);
  await releaseRow(w.order, 'INT-x', { matter: 'floor:logo',
    words: 'Read it again.', by: 'account-manager' }, seatsOf(yes));
  const talk = w.shelf.get('floor:logo');
  assert.equal(talk.turns.find((x) => x.released).by, 'account-manager');
  reads(talk);
});

test('a release that names no seat is refused aloud', async (t) => {
  const w = await world(t);
  const before = w.shelf.get('floor:logo');
  for (const by of [undefined, 'person']) {
    await assert.rejects(reopenFloor(w.out, 'Again.', seatsOf(yes), { by }),
      /names no seat/);
  }
  assert.deepEqual(w.shelf.get('floor:logo'), before);
});

test('a talk the run came back to reads by the contract', async (t) => {
  const w = await world(t);
  const calls = w.shelf.get('floor:logo').calls.length;
  const talk = await w.judge(5, seatsOf(yes));
  // the silent sides are asked when due and their yes ends the talk
  assert.ok(talk.calls.length > calls);
  assert.equal(talk.state, 'confirmed');
  reads(talk);
});
