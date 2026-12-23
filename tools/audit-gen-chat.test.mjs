// The chat's loop counts every call it paid for, and a reply whose
// outcomes block cannot be read still reaches the client. Stand-ins.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { chatAsk, chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';

const END = { reason: 'finished', turns: 1, costMicros: 1000,
  usage: { inputTokens: 1, outputTokens: 1, cachedTokens: 0 } };

const session = (says) => {
  let n = 0;
  return { run: async (r) => {
    r.emit({ kind: 'message', text: says[n++] });
    return END;
  } };
};

test('an asked-again answer is priced as both calls', async () => {
  let n = 0;
  const ask = chatAsk(async () => ({ text: `answer ${++n}`,
    costUsd: 0.01 * n }), { services: ['support'], config: config(true),
    gate: (t) => (t === 'answer 1' ? ['a term'] : []) });
  const r = await ask({ task: 'q' });
  assert.equal(r.text, 'answer 2');
  assert.equal(Number(r.costUsd.toFixed(4)), 0.03);
});

test('a reply refused twice still carries what both runs cost',
  async () => {
    const s = chatSession(session(['bad', 'bad again']), { services:
      ['support'], config: config(true), gate: () => ['a term'] });
    const end = await s.run({ first: 'hi', emit: () => {} });
    assert.equal(end.reason, 'error');
    assert.equal(end.costMicros, 2000);
  });

for (const block of ['{}', 'not json']) {
  test(`an outcomes block of "${block}" does not lose the reply`,
    async () => {
      const said = [];
      const s = chatSession(session(['bad', `fine\n\`\`\`outcomes\n${
        block}\n\`\`\``]), { services: ['support'], config: config(true),
        gate: (t) => (t === 'bad' ? ['a term'] : []) });
      const end = await s.run({ first: 'hi',
        emit: (e) => said.push(e.text) });
      assert.equal(end.reason, 'finished');
      assert.deepEqual(said, ['fine']);
    });
}
