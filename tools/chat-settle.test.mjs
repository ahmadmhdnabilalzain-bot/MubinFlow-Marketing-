// The chat talks of a folder are settled from the kept draft: nothing is
// drafted, the row goes, and the next try sends with nothing bought.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { settleChatTalks } from './lib/chat-settle.mjs';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'support/bar' }], checked: [] });

function age(dir, min) {
  const at = path.join(dir, 'talks');
  for (const f of fs.readdirSync(at)) {
    const talks = JSON.parse(fs.readFileSync(path.join(at, f), 'utf8'));
    const filed = talks.flatMap((t) => [...t.turns, ...t.calls ?? []]);
    for (const x of filed) {
      x.at = new Date(Date.parse(x.at) - min * 60_000).toISOString();
    }
    fs.writeFileSync(path.join(at, f), JSON.stringify(talks));
  }
}

test('one confirmation settles it, and the retry buys nothing', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-settle-'));
  let silent = true;
  const calls = [];
  const ask = async (a) => {
    const all = `${a.system ?? ''}\n${a.task}`;
    if (/"settled"/.test(all)) {
      calls.push('confirm');
      return { costUsd: 0, text: silent ? ''
        : '{"settled":true,"words":"This may go out."}' };
    }
    calls.push(a.system?.startsWith('Review this') ? 'review' : 'draft');
    return { costUsd: 0, text: a.system?.startsWith('Review this')
      ? points : 'the answer' };
  };
  const o = { ask, config: config(false) };
  const send = () => chatAsk(ask, { ...o, services: ['support'],
    usage: { dir, job: 'INT-intake-demo' } })({ task: 'a question' });
  await assert.rejects(send());
  calls.length = 0;
  assert.equal((await settleChatTalks(dir, o))[0].state, 'answered');
  assert.deepEqual(calls, [], 'not due: nobody is asked');
  silent = false;
  age(dir, 11);
  const [got] = await settleChatTalks(dir, o);
  assert.equal(got.state, 'confirmed');
  assert.deepEqual(calls, ['confirm']);
  calls.length = 0;
  assert.equal((await send()).text, 'the answer');
  assert.deepEqual(calls, []);
  assert.deepEqual(JSON.parse(fs.readFileSync(path.join(dir,
    'held.json'), 'utf8')), []);
});
