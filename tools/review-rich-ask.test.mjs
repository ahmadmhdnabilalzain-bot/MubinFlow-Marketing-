// Review of 5bb: the design is told what the client chose, and a design
// without it is refused at the design step, not after at the build.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { askRich } from './lib/rich-ask.mjs';

const answer = (kind) => async (q) => {
  answer.task = q.task;
  return { text: JSON.stringify({ routes: [{ kind, why: 'x' }],
    references: ['https://example.com'] }) };
};

test('5bb: the design step is told the client\'s choice', async () => {
  await askRich({}, answer('film'), 'film');
  assert.match(answer.task, /the client chose film/);
});

test('5bb: a design without the chosen one is refused', async () => {
  const r = await askRich({}, answer('live-3d'), 'film');
  assert.match(r.refusal ?? '', /the client chose film/);
});

test('5bb: with no choice yet, any of the three stands', async () => {
  const r = await askRich({}, answer('made-3d'));
  assert.equal(r.refusal, undefined);
});
