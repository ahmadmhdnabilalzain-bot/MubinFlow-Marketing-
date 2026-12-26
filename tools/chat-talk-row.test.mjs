// A held reply talk has one row in its folder, filed by the run that found
// it held, and the row is gone once the talk confirms.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'support/bar' }], checked: [] });

const read = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));

/** Every turn of the folder's talk moved `min` minutes into the past. */
function age(dir, min) {
  const file = path.join(dir, 'talks', fs.readdirSync(
    path.join(dir, 'talks'))[0]);
  const talks = read(file);
  for (const x of talks.flatMap((t) => t.turns)) {
    x.at = new Date(Date.parse(x.at) - min * 60_000).toISOString();
  }
  fs.writeFileSync(file, JSON.stringify(talks));
}

test('held, then confirmed: one row, then none', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-row-'));
  let silent = true;
  const ask = async (a) => {
    if (/"settled"/.test(`${a.system ?? ''}\n${a.task}`)) {
      return { costUsd: 0, text: silent ? ''
        : '{"settled":true,"words":"This may go out."}' };
    }
    return { costUsd: 0, text: a.system?.startsWith('Review this')
      ? points : 'the answer' };
  };
  const send = () => chatAsk(ask, { ask, services: ['support'],
    config: config(false), usage: { dir, job: 'INT-intake-demo' } })(
    { task: 'a question' });
  const rows = () => read(path.join(dir, 'held.json'))
    .filter((r) => r.kind === 'held');
  await assert.rejects(send());
  await assert.rejects(send());
  assert.equal(rows().length, 1);
  silent = false;
  age(dir, 11);
  assert.equal((await send()).text, 'the answer');
  assert.equal(rows().length, 0);
});
