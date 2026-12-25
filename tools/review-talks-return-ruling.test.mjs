// A ruling that does not stand changes what happens next on a returned
// website point: the writer's next version carries it out, and a signed
// document it goes against stops loudly.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import 'tsx';
import { answerReturns, closeReturns }
  from './lib/site-return-talk.mjs';
import { siteTalkProblems } from './lib/site-talk.mjs';

const artifact = 'website-copy';
const point = { id: 'g1', by: 'gulf-reader', kind: 'blocking',
  state: 'open', version: 1, text: 'It reads as translated.' };
const envelope = (version, status) => ({ version, status,
  ledger: [point], reviews: [{ by: 'gulf-reader', verdict: 'return' }] });

function job() {
  const seat = async ({ step, task }) => {
    if (step === 'talk-returns') {
      return JSON.stringify({ verdicts: JSON.parse(task).map(({ id }) => ({
        id, settled: false, words: 'Still translated.' })) });
    }
    if (step === 'talk-answer') return '{"done":"I changed it."}';
    return JSON.stringify(step === 'talk-rule'
      ? { stands: false, words: 'Write the line again.' }
      : { confirmed: true, words: 'I have it.' });
  };
  return { order: {}, seat, cacheDir: fs.mkdtempSync(path.join(os.tmpdir(),
    'rr-')) };
}
const answer = (ctx, version) => answerReturns(ctx, {}, { artifact,
  version, points: [point], done: { g1: `Written for ${version}.` } });

test('the next version carries out a ruling against the point', async () => {
  const ctx = job();
  for (const v of [2, 3, 4]) {
    await answer(ctx, v);
    await closeReturns(ctx, {}, artifact, envelope(v, 'draft'));
  }
  const [t] = ctx.order.talks;
  assert.equal(t.stands, false);
  assert.equal(siteTalkProblems(ctx.order, artifact).length, 1);
  await answer(ctx, 5);
  assert.equal(ctx.order.talks.length, 1, 'the ruled talk is taken up');
  assert.deepEqual(siteTalkProblems(ctx.order, artifact), []);
});

test('a ruling against a signed document stops loudly', async () => {
  const ctx = job();
  await answer(ctx, 2);
  await assert.rejects(closeReturns(ctx, {}, artifact,
    envelope(2, 'signed-off')), /Write the line again/);
  assert.equal(siteTalkProblems(ctx.order, artifact).length, 1);
});
