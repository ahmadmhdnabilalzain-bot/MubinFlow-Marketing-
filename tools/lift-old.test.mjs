// A talk confirmed on "stands" before lifting was asked holds no mark of
// it: its next run asks the two seats once. It passes nothing before that,
// and is not held for good.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { handOverProblems, runHandOvers } from './lib/hand-over.mjs';
import { had, lifting, ruled } from './lib/had-testkit.mjs';
import { goesOn, unsettled } from './lib/talk-state.mjs';
import { liftSeat } from './lib/talk-seats.mjs';
import { talkRules } from './lib/talks.mjs';
import { unfinished } from './lib/talk-unfinished.mjs';
import { directorSignOff } from './lib/visual-flow-records.mjs';

/** An order whose hand-over talk was ruled "stands" by the old code. */
async function old() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'lift-old-'));
  fs.writeFileSync(path.join(dir, 'copy.md'), 'The hero line.');
  const file = path.join(dir, 'order.json');
  const made = { artifact: 'website-copy', role: 'copywriter', round: 1,
    files: ['copy.md'] };
  fs.writeFileSync(file, JSON.stringify({ jobNumber: 'J-1', records: [
    { ...made, kind: 'make' },
    { artifact: 'website-design', role: 'graphic-designer', kind: 'make' },
    directorSignOff({}, { ...made, role: 'creative-director' },
      { version: 1, model: 'stand-in' })] }));
  await runHandOvers(file, { 'job-number': 'J-1' }, { ask: seats('claim') });
  const order = JSON.parse(fs.readFileSync(file, 'utf8'));
  const [talk] = order.talks;
  const { lifted, lifting: kept, notLifted, ...before } = talk;
  fs.writeFileSync(file, JSON.stringify({ ...order, approvals: [],
    talks: [before] }));
  return file;
}
const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const rows = (f) => (read(f).approvals ?? []).filter((r) => r.kind === 'held');

const count = { asked: 0, ruled: 0 };
/** `kind`: what both seats name; '' says nothing. */
function seats(kind) {
  return async (q) => {
    if (lifting(q.task)) {
      count.asked += 1;
      return { text: kind && lifting(q.task, kind) };
    }
    if (q.task.includes('Rule on it')) {
      count.ruled += 1;
      return { text: ruled('Use it.') };
    }
    if (q.task.includes('"confirmed"')) return { text: had('I have it.') };
    if (q.task.includes('Answer the open')) return { text: 'For phones.' };
    return { text: JSON.stringify({ 'website-copy': { usable: false,
      words: 'The opening is heavy to look at.' } }) };
  };
}
async function again(file, kind) {
  Object.assign(count, { asked: 0, ruled: 0 });
  await runHandOvers(file, { 'job-number': 'J-1' }, { ask: seats(kind) });
}

test('before its next run an old "stands" passes nothing', async () => {
  const file = await old();
  const [talk] = read(file).talks;
  assert.equal(talk.stands, true);
  assert.equal(goesOn(talk), false);
  assert.equal(unsettled(talk), true);
  assert.equal(handOverProblems(read(file)).length, 1);
});

for (const [name, kind, held] of [['taste ends it', 'mood', 0],
  ['a hard fault holds it', 'claim', 1], ['silence holds it', '', 1]]) {
  test(`an old "stands", next run: ${name}`, async () => {
    const file = await old();
    await again(file, kind);
    // the two seats once each; silence is asked twice, the first of them
    assert.equal(count.asked, 2);
    assert.equal(count.ruled, 0, 'nothing is ruled again');
    assert.equal(rows(file).length, held);
    assert.equal(handOverProblems(read(file)).length, held);
    await again(file, kind);
    assert.equal(count.asked, 0, 'asked once');
    assert.equal(rows(file).length, held);
  });
}

test('a piece run again takes up its old talk and asks', async () => {
  const r = await talkRules();
  const at = new Date().toISOString();
  let t = r.marketingTalkOpen({ id: 'copy-review:p1', client: 'us',
    channel: 'copy-review', opener: 'creative-director', to: 'copywriter',
    question: 'The opening is heavy to look at.' }, at);
  t = { ...t, state: 'confirmed', stands: true, ruler: 'managing-director',
    answer: 'It is as meant.' };
  const talks = [t];
  let asked = 0;
  const order = { jobNumber: 'J-1' };
  await unfinished({ talks, save: () => {}, on: order, order: 'J-1',
    matter: 'p1', lift: liftSeat((_seat, task) => {
      asked += 1;
      return lifting(task);
    }) });
  assert.equal(asked, 2);
  assert.equal(talks[0].lifted, true);
  assert.equal(goesOn(talks[0]), true);
});

test('a talk of the app\'s own engine waits for no mark', () => {
  const t = { channel: 'arabic-approve', state: 'confirmed', stands: true,
    ruler: 'managing-director' };
  assert.equal(unsettled(t), false);
  assert.equal(unsettled({ ...t, channel: 'hand-over' }), true);
  assert.equal(unsettled({ ...t, channel: undefined }), true);
});
