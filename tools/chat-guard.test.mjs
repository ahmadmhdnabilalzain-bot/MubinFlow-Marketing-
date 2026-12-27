// Nothing that shows our workings reaches a client: the outcomes block is
// taken out of a spoken reply, a leak is asked again once and then held
// with a row, and a review call that fails files its row at once.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk, chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { withUsage } from './lib/usage.mjs';

const BLOCK = '\n```outcomes\n{"outcomes":[]}\n```';

/** A seat that answers by its tool; `says` one per run. */
function world(says, { review, held = true } = {}) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-'));
  let n = 0;
  const written = { say: undefined };
  const inner = { run: async (r) => {
    await r.dispatch('reply', { say: says[Math.min(n++, says.length - 1)] });
    return { reason: 'finished', turns: 1, costMicros: 0, usage: {} };
  } };
  const session = chatSession(inner, { config: config(held),
    services: ['support'], gate: (t) => (t.includes('REFUSE')
      ? ['refused'] : []), ask: review });
  const run = () => withUsage({ job: 'INT-intake-demo', dir,
    message: 'demo/m1' }, () => session.run({ first: 'hi',
    tools: [{ name: 'reply' }], emit: () => {},
    dispatch: async (name, input) => {
      written.say = input.say;
      return { text: 'ok', images: [] };
    } }));
  const rows = () => {
    const f = path.join(dir, 'held.json');
    return fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : [];
  };
  return { run, written, rows };
}

test('the outcomes block never reaches the client', async () => {
  const w = world(['REFUSE this', `Said again.${BLOCK}`]);
  await w.run();
  assert.equal(w.written.say, 'Said again.');
});

for (const leak of [`Here it is.\n\`\`\`json\n{}\n\`\`\``,
  '{"say": "hello"}', 'See tools/lib/chat-talk.mjs for it.']) {
  test(`a leak is asked again once: ${leak.slice(0, 18)}`, async () => {
    const w = world([leak, 'Plain words.']);
    await w.run();
    assert.equal(w.written.say, 'Plain words.');
    assert.deepEqual(w.rows(), []);
  });
}

test('a leak said again is held with a row', async () => {
  const w = world(['{"a": 1}']);
  await assert.rejects(w.run(), /nothing is sent/);
  assert.equal(w.rows().length, 1);
});

test('a review call that fails files a row at once', async () => {
  const w = world(['Plain words.'], { held: false,
    review: async () => ({ costUsd: 0, text: '' }) });
  await assert.rejects(w.run());
  assert.equal(w.rows().length, 1);
});

/** The road a command takes: `chatAsk` with no option of its own. */
async function live(answers) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'guard-ask-'));
  let n = 0;
  const ask = async () => ({ costUsd: 0,
    text: answers[Math.min(n++, answers.length - 1)] });
  const got = await chatAsk(ask, { config: config(true),
    services: ['support'], usage: { job: 'INT-intake-demo', dir } })(
    { system: 'Ask the client.', task: 'hours?' });
  return { text: got.text, asked: n, dir };
}

test('the live ask road: a leak is asked again, then held', async () => {
  const ok = await live(['See tools/lib/chat.mjs.', 'We open at nine.']);
  assert.equal(ok.text, 'We open at nine.');
  assert.equal(ok.asked, 2);
  await assert.rejects(live(['["x", "in tools/lib/chat.mjs"]']),
    /our own workings/);
  const data = await live(['["مرحبا", "We open at nine."]']);
  assert.equal(data.asked, 1, 'data a caller parses is not a leak');
});
