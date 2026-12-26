// A preview picture ruled against (lib/preview-talk.mjs): the prompt
// writer is given the ruling, and only words it has not said meet it.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { had, ruled } from './lib/had-testkit.mjs';
import { previewTalk } from './lib/preview-talk.mjs';
import { talkProblems } from './lib/talks.mjs';

const ORDER = 'Show the cup on its own.';

async function refused(answer) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'preview-ruled-'));
  const sent = [];
  const ask = async (q) => {
    const t = `${q.system}${q.task}`;
    if (/"confirmed"/.test(t)) return { text: had('I have it.') };
    if (/"stands"/.test(t)) return { text: ruled(ORDER, false) };
    // the director's own yes or no on what the writer then said
    if (/"settled"/.test(q.task)) {
      const settled = q.task.includes('A cup alone');
      return { text: JSON.stringify({ settled, words: settled
        ? 'That is what I asked.' : 'That does not do it.' }) };
    }
    sent.push(q.task);
    return { text: q.task.includes(ORDER) ? answer : 'I hold to it.' };
  };
  const talk = previewTalk({ dir, job: 'INT-x', concept: 'a', ask });
  for (let round = 1; round <= 4; round += 1) {
    await talk.heard({ bytes: Buffer.from(`p${round}`), round,
      passed: false, plain: ['cut off'], judged: 'The hand is cut off.',
      prompt: 'A hand holding a cup.' });
  }
  const file = path.join(dir, 'talks.json');
  const got = JSON.parse(fs.readFileSync(file, 'utf8'));
  return { sent, talks: got.talks ?? got };
}

test('the writer is given the ruling and new words meet it', async () => {
  const { sent, talks } = await refused('A cup alone on a table.');
  assert.ok(sent.some((task) => task.includes(ORDER)));
  assert.deepEqual(talkProblems(talks), []);
  assert.ok(talks[0].acted);
});

test('words the writer already said hold the talk', async () => {
  const { talks } = await refused('A hand holding a cup.');
  assert.equal(talks[0].acted, undefined);
  assert.equal(talkProblems(talks).length, 1);
});

test('new words that refuse the ruling hold the talk', async () => {
  const { talks } = await refused('I will not. The picture stays.');
  assert.equal(talks[0].acted, undefined);
  assert.equal(talkProblems(talks).length, 1);
});
