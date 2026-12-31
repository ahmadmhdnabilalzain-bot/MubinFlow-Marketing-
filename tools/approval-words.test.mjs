// An approval's talks hold only a seat's own words: a review or a consult
// with none holds the matter, and the next run asks it once more.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { loadApprovals } from './lib/approvals.mjs';
import { approve } from './lib/approval-run.mjs';

const root = new URL('..', import.meta.url).pathname;
const matrix = loadApprovals(root);
const agents = JSON.parse(fs.readFileSync(`${root}org/org.json`, 'utf8'))
  .agents.map((a) => a.id);
const r = (verdict, ...reasons) => ({ verdict, reasons });

/** Answers each call from `queue`; a talk move says its own line. */
const seats = (queue, asked = []) => async (i) => {
  asked.push(`${i.kind}:${i.seat}`);
  if (i.kind === 'review' || i.kind === 'consult') {
    return queue.length > 1 ? queue.shift() : queue[0];
  }
  return { words: `${i.seat} says so.`, settled: true };
};
const run = (queue, talks = [], asked = []) => approve({ talks, agents,
  order: 'J1', artifact: 'copy-deliverable', matrix,
  ask: seats(queue, asked) });
const held = (got, why) => {
  assert.equal(got.status, 'held');
  assert.match(got.records.at(-1).why, why);
};
const texts = (talks) => talks.flatMap((t) => t.turns.map((x) => x.text));

test('a send-back and a pass with no words are refused', async () => {
  const talks = [];
  const asked = [];
  const got = await run([r('return'), r('return'), r('approve')], talks,
    asked);
  held(got, /creative-director gave no words of its own/);
  assert.equal(asked.length, 1);
  assert.deepEqual(talks, []);
});

test('a pass with no words is asked for next run, then filed', async () => {
  const talks = [];
  const queue = [r('return', 'Say it plainly.'), r('approve'),
    r('approve', 'It reads plainly now.')];
  held(await run(queue, talks), /gave no words of its own/);
  const got = await run(queue, talks);
  assert.equal(got.status, 'signed-off');
  assert.deepEqual(got.records.at(-1).reasons, ['It reads plainly now.']);
  assert.ok(texts(talks).includes('It reads plainly now.'));
  assert.ok(texts(talks).includes('Say it plainly.'));
  assert.ok(!texts(talks).some((x) => x === 'approved' || x === 'sent back'));
});

test('a pass that never says why closes no talk', async () => {
  const talks = [];
  held(await run([r('return', 'Say it plainly.'), r('approve')], talks),
    /gave no words of its own/);
  assert.deepEqual(talks.map((t) => t.state), ['answered']);
});

test('a consulted seat with no words stops the run', async () => {
  const talks = [];
  held(await run([{ ...r('consult'), consult: {
    seat: 'copywriter', question: 'Is the tone right?' } },
  { stance: 'approve', reasons: [] }], talks),
  /copywriter gave no words of its own/);
  assert.deepEqual(talks.map((t) => t.state), ['open']);
});

test('what is handed up is asked in the seat\'s own words', async () => {
  const talks = [];
  await run([r('doubt', 'The claim may not hold.'),
    r('approve', 'It holds; I checked it.')], talks);
  const up = talks.find((t) => t.id.includes(':up:'));
  assert.equal(up.question, 'The claim may not hold.');
});
