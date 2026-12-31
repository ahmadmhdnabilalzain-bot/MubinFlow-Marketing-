// Runs the real functions of the site-return channel: the writer's
// answers, then the reviewer's own act on the stored document.
import 'tsx';
import { counted } from './calls.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { answerReturns, closeReturns } from '../lib/site-return-talk.mjs';
import { siteTalkProblems } from '../lib/site-talk.mjs';
import { SAME, step } from './plant.mjs';
import { onDisk } from './shelf.mjs';

import { writerSays, writerStep } from './writer.mjs';

const artifact = 'website-copy';
const point = { id: 'g1', by: 'gulf-reader', kind: 'blocking',
  state: 'open', version: 1, wrong: 'The first line reads as translated.' };
const signed = (state) => ({ version: 2, status: 'signed-off', reviews: [],
  ledger: [{ ...point, state, ...(state === 'fixed'
    ? { closedIn: 2 } : {}) }] });

const verdicts = (task, settled) => ({ verdicts: JSON.parse(task)
  .map(({ id }) => ({ id, settled,
    words: settled ? 'I accept it.' : 'It still reads as translated.' })) });

/** A stand-in seat; `read` answers the reviewer's one call. */
const seat = (read) => async ({ step, task }) => {
  if (step.startsWith('ruled-')) return writerSays();
  if (step === 'used-check') {
    return '{"settled":true,"words":"It reads as written now."}';
  }
  if (step === 'talk-returns') return JSON.stringify(read(task));
  if (step === 'talk-answer') {
    return JSON.stringify({ done: 'The line now reads as written.' });
  }
  const words = 'Keep the line as the writer has it.';
  return JSON.stringify(step.startsWith('talk-have')
    ? { confirmed: true, words } : { stands: true, words });
};

/** The writer answered version 2; the reviewer has not looked yet. */
async function answered(read) {
  const ctx = { order: { talks: onDisk([]) }, seat: counted(seat(read)),
    cacheDir: fs.mkdtempSync(path.join(os.tmpdir(), 'talk-ret-')) };
  ctx.save = () => fs.writeFileSync(`${ctx.cacheDir}/order.json`,
    JSON.stringify(ctx.order));
  await answerReturns(ctx, {}, { artifact, version: 2, points: [point],
    done: { g1: 'The first line is written anew.' } });
  return ctx;
}

export default async function probe() {
  const good = await answered((task) => verdicts(task, true));
  const block = siteTalkProblems(good.order, artifact);
  await closeReturns(good, {}, artifact, signed('fixed'));
  const lost = await answered(() => {
    throw new Error('the reviewer run failed');
  });
  await assert.rejects(closeReturns(lost, {}, artifact, signed('recorded')),
    /run failed/);
  assert.equal(lost.order.talks[0].state, 'answered');
  // the reviewer is back: the same command ends the talk it left open
  lost.seat = counted(seat((task) => verdicts(task, true)));
  await closeReturns(lost, {}, artifact, signed('recorded'));
  assert.equal(lost.order.talks[0].state, 'confirmed');
  const never = await answered((task) => verdicts(task, false));
  await step(() => closeReturns(never, {}, artifact, signed('recorded')),
    () => siteTalkProblems(never.order, artifact).join('; '), SAME);
  await writerStep(never, artifact);
  // the work is right: the run after it simply goes on
  if (process.env.TALK_PLANT === 'fresh') {
    await closeReturns(never, {}, artifact, signed('recorded'));
    assert.deepEqual(siteTalkProblems(never.order, artifact), []);
  }
  return { block, confirmed: good.order.talks[0],
    third: never.order.talks[0] };
}
