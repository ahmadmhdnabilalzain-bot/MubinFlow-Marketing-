// While a talk holds a chat reply back, what was bought for it is kept: the
// late yes buys nothing again. A reply that was sent keeps nothing. USD 0.
import './lib/ts-load.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const POINTS = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'account-manager/bar' }], checked: [] });

test('a sent reply is bought anew when asked again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-kept-'));
  let drafts = 0;
  const ask = async (a) => {
    let text = 'the answer';
    if (a.system?.startsWith('Confirm or not')) {
      text = JSON.stringify({ settled: true, words: 'as read' });
    } else if (a.system?.startsWith('Review this')) text = POINTS;
    else if (!String(a.task).includes('--- adjustments')) drafts += 1;
    return { text, costUsd: 0, model: a.model };
  };
  const chat = chatAsk(ask, { ask, config: config(false), usage: { dir } });
  await chat({ task: 'a question' });
  await chat({ task: 'a question' });
  assert.equal(drafts, 2);
  const kept = path.join(dir, 'chat-kept');
  assert.deepEqual(fs.existsSync(kept) ? fs.readdirSync(kept) : [], []);
});
