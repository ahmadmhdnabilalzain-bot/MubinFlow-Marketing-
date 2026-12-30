// An open talk is its order, step, seat, colleague, piece or request and
// question: four runs leave one row, and two pieces never cross.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { openTalkWorld } from './lib/open-talk-testkit.mjs';
import { withActions } from './lib/actions.mjs';
import { openRows } from './lib/held-rows.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const ask = (question) => JSON.stringify({ ask: { to: 'web-developer',
  question } });

test('four runs of a held open talk: one talk, one row', async () => {
  const w = openTalkWorld();
  const order = path.join(w.dir, 'order.json');
  fs.mkdirSync(w.dir, { recursive: true });
  fs.writeFileSync(order, '{}');
  // ruled that it does not stand, and the maker will not act
  const say = (c) => {
    if (c.task.includes('You are above both')) {
      return ruled('Keep it under forty.', false);
    }
    if (c.task.includes('Do what the manager ruled')) {
      return '{"confirmed":false,"words":"I will not."}';
    }
    if (c.task.includes('you do not refuse it')) return had('I have it.');
    if (c.agent === 'web-developer') return 'Forty characters.';
    return !c.task.includes('## Your talks')
      || c.task.includes('has answered. If that settles')
      ? ask('How long may it be?') : 'Built.';
  };
  for (let n = 0; n < 4; n += 1) {
    await withOutcome(order, () => w.run(say), w.job);
    assert.equal(w.talks().length, 1, `run ${n + 1}`);
    assert.equal(openRows(order, w.job).length, 1, `run ${n + 1}`);
  }
});

test('a talk of piece A is not taken up by piece B', async () => {
  const w = openTalkWorld();
  const dies = (c) => {
    if (c.agent === 'web-developer') throw new Error('the run died');
    return ask('How long may A be?');
  };
  const piece = (id, say) => withActions({ pieceId: id },
    () => w.run(say, 'web-copy', 'Write the line.'));
  await assert.rejects(piece('p1', dies));
  const seen = [];
  await piece('p2', (c) => {
    seen.push(c.task);
    return 'Built B.';
  });
  assert.equal(seen.length, 1);
  assert.doesNotMatch(seen[0], /How long may A be/);
  assert.equal(w.talks().length, 1);
});

test('while the talk with a colleague is open, no second one is paid',
  async () => {
    const w = openTalkWorld();
    const to = (id, question) => JSON.stringify({ ask: { to: id, question } });
    let told = 0;
    const say = (c) => {
      if (c.agent !== 'copywriter') return 'An answer.';
      if (c.task.includes('is still open')) {
        told += 1;
        return 'SETTLED: done.\nBuilt.';
      }
      if (!c.task.includes('## Your talks')) {
        return to('web-developer', 'How long may it be?');
      }
      // asked of the reader while the developer's talk waits, then of the
      // developer again from inside the reader's talk
      if (!c.task.includes('with gulf-reader')) {
        return to('gulf-reader', 'Does it read well?');
      }
      return /gulf-reader \(confirmed\)/.test(c.task)
        ? 'SETTLED: done.\nBuilt.' : to('web-developer', 'May it break?');
    };
    await w.run(say);
    assert.ok(told, 'the seat was not told its talk is open');
    assert.equal(w.talks().filter((t) => t.to === 'web-developer').length, 1);
  });
