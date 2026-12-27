// One run gives one reply: every message it writes is joined into the one
// text the gate and the checkers read, and that is what is sent.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { sha } from './lib/gen-loop-record.mjs';
import { withUsage } from './lib/usage.mjs';

async function run(says, held = false) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'one-reply-'));
  const read = [], gated = [], sent = [];
  const ask = async (a) => {
    read.push(a.task);
    return { costUsd: 0, text: JSON.stringify({ adjustments: [],
      checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
        .map((m) => ({ segment: m[1], reason: 'read' })) }) };
  };
  const inner = { run: async (r) => {
    for (const text of says) r.emit({ kind: 'message', text });
    return { reason: 'finished', turns: 1, costMicros: 0, usage: {} };
  } };
  const session = chatSession(inner, { ask, config: config(held),
    services: ['support'], gate: (t) => { gated.push(t); return []; } });
  await withUsage({ job: 'INT-intake-demo', dir, message: 'demo/m1' },
    () => session.run({ first: 'hello',
      emit: (e) => sent.push(e.text) }));
  return { read, gated, sent };
}

test('two messages of a run are one reply, read whole', async () => {
  const { read, gated, sent } = await run(['First part.', 'The answer.']);
  assert.equal(sent.length, 1);
  assert.equal(sent[0], 'First part.\n\nThe answer.');
  assert.ok(read[0].includes(sent[0]), 'the reviewer read it all');
  assert.equal(sha(gated.at(-1)), sha(sent[0]), 'words sent = checked');
});

test('the hold changes nothing: the gate reads it all', async () => {
  const { gated, sent } = await run(['First part.', 'The answer.'], true);
  assert.equal(sha(gated.at(-1)), sha(sent[0]));
});

test('an empty reply is no reply', async () => {
  const { sent } = await run(['', '  \n'], true);
  assert.deepEqual(sent, []);
});
