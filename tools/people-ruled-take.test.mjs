// After a ruling on a take (lib/people-talk.mjs): a new take acts it only
// when the judge accepts it in own words; two refused takes hold the work
// (4k), on a rerun too, unless a person releases one.
import { wordsOf } from './lib/refused-testkit.mjs';
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { TALK_FORM } from './lib/gen-loop-talk.mjs';
import { openRows } from './lib/held-rows.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { peopleTalks, storeOf } from './lib/people-talk.mjs';

const ORDER = 'Show hands only.';
const no = { believed: false, words: 'The face is still there.' };
const yes = { believed: true, words: 'Only hands now: I accept it.' };

/** A fresh order whose one work is already ruled against. */
async function ruledWork() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-take-'));
  const talk = peopleTalks({ job: 'J-r', dir, ask: async (c) => ({ text:
    c.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, false)
      : c.task.startsWith(TALK_FORM.have) ? had('I have it.') : 'No.' }) });
  let n = 0;
  const hear = (verdict, bytes = `take-${n += 1}`) => talk.heard({
    key: 'w', verdict, bytes: Buffer.from(bytes),
    carried: talk.gate('w').order });
  for (let i = 0; i < 3; i += 1) await hear(no);
  assert.equal(wordsOf(talk.gate('w').order), ORDER);
  const first = () => storeOf(dir).talks[0];
  const held = () => openRows(path.join(dir, 'order.json'));
  return { dir, talk, hear, first, held };
}

test('a take the judge still refuses does not act the ruling', async () => {
  const { hear, first, held } = await ruledWork();
  assert.equal(wordsOf(await hear(no)), ORDER);
  assert.equal(first().acted, undefined);
  // the talk is ruled and not acted on: the door's one row says so
  const { id } = first();
  assert.deepEqual(held().map((r) => r.why), [`Talk ${id} is held: talk ${
    id}: quality-reviewer with generation-specialist is ruled and not acted `
    + 'on: the ruling is "Show hands only.".']);
});

test('the judge\'s yes on a new take acts it, in the judge\'s words',
  async () => {
    const { hear, first } = await ruledWork();
    await hear(yes);
    assert.ok(first().acted);
    assert.ok(first().turns.some((x) => x.text === yes.words));
  });

test('the second refused take holds the work, and so does every rerun',
  async () => {
    const { hear, first, held } = await ruledWork();
    await hear(no, 'a');
    await assert.rejects(hear(no, 'b'), /still there/);
    await assert.rejects(hear(no, 'b'), /still there/);
    assert.equal(held().length, 1);
    assert.equal(first().acted, undefined);
  });

test('a person\'s release buys one more judging', async () => {
  const { dir, hear, first } = await ruledWork();
  await hear(no, 'a');
  await assert.rejects(hear(no, 'b'), /still there/);
  const base = first().id;
  fs.writeFileSync(path.join(dir, 'people', 'releases.json'),
    JSON.stringify([{ talk: base, by: 'owner', on: '2026-12-25' }]));
  await hear(yes, 'c');
  assert.ok(first().acted);
});

test('ruled "stands" and unconfirmed lifts nothing', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-unhad-'));
  const talk = peopleTalks({ job: 'J-r', dir, ask: async (c) => ({ text:
    c.task.startsWith(TALK_FORM.rule) ? ruled(ORDER, true)
      : c.task.startsWith(TALK_FORM.have)
        ? '{"confirmed":false,"words":"I do not have it."}' : 'No.' }) });
  for (let i = 0; i < 3; i += 1) {
    await talk.heard({ key: 'w', verdict: no, bytes: Buffer.from(`t${i}`),
      carried: null }).catch(() => {});
  }
  const [kept] = storeOf(dir).talks;
  assert.equal(kept.stands, true);
  assert.notEqual(kept.state, 'confirmed');
  assert.equal(talk.ruledOn('w').stands, false);
});
