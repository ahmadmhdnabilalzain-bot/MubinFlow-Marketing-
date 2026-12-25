// A ruling on words: a writer who says the same words again has not acted,
// so the talk holds and nothing goes on.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { openingTalk } from './lib/opening-talk.mjs';
import { openingReceipt } from './lib/opening-receipt.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const NOTE = '\n\n[DATA the opening]\n{"does":"a press opens a room"}';
const dirOf = () => fs.mkdtempSync(path.join(os.tmpdir(), 'ruled-words-'));

test('the opening writer repeating itself is not acted', async () => {
  const dir = dirOf();
  const order = { scenario: 'new', records: [] };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  const ask = async ({ task }) => {
    let text = 'The room is the cover.';
    if (task.includes('The writer says')) {
      text = '{"settled":false,"words":"the room is missing"}';
    }
    if (task.includes('Two of our agents')) text = ruled('Name the room.',
      false);
    if (task.includes('Say whether you have')) text = had('I have it.');
    if (task.includes('manager ruled and give')) text = had(text);
    return { text, costUsd: 0 };
  };
  await assert.rejects(openingTalk({ file, order, jobNumber: 'J1' },
    { ask, jobsRoot: dir }, NOTE), /ruled and not acted on/);
});

test('the director repeating its answer is not acted', async () => {
  const dir = dirOf();
  const ask = async ({ task }) => {
    let text = 'The first moment comes first.';
    if (task.includes('You are about to build')) {
      text = '{"settled":false,"words":"which moment comes first?"}';
    } else if (task.includes('did not agree')) {
      text = ruled('Say which moment comes first.', false);
    } else if (task.includes('Say whether you have')) text = had('Yes.');
    if (task.includes('manager ruled and give')) text = had(text);
    return { text, costUsd: 0 };
  };
  const got = await openingReceipt({ jobNumber: 'J2', order: {},
    file: path.join(dir, 'order.json') }, { ask, jobsRoot: dir },
  { actions: ['website-studies'], material: 'the concept' });
  assert.match(got.refusal?.message ?? '', /ruled and not acted on/);
});
