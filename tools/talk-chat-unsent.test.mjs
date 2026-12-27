// A chat keeps no talk between questions, so it has no held step to run
// again. What it must prove instead: a reply whose talk is not confirmed
// is never sent, on either chat road, and not on the same question again.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk, chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';
import { withUsage } from './lib/usage.mjs';

const no = JSON.stringify({ settled: false, words: 'still too long' });
const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'account-manager/bar' }], checked: [] });
const refused = JSON.stringify({ confirmed: false, words: 'not clear' });
const crash = () => { throw new Error('the run stopped'); };

// what goes wrong, and what each of the manager and the sides then says
const CASES = {
  'a side refuses the ruling': { have: () => refused },
  'a side says nothing': { have: () => '' },
  'the manager says nothing': { rule: () => '' },
  'the run stops at the confirmation': { have: crash },
  'the run stops at the reading': { read: crash },
};

const seat = (how) => async (a) => {
  const system = a.system ?? '';
  let text = 'the draft';
  if (system.startsWith('Review this')) text = points;
  else if (system.startsWith('Confirm or not')) text = (how.read?.()) ?? no;
  else if (system.startsWith('Rule on')) {
    text = how.rule ? how.rule() : ruled('Say it shorter.', false);
  } else if (system.includes('you have this ruling')) {
    text = how.have ? how.have() : had('I have it.');
  }
  return { text, costUsd: 0, model: a.model };
};

/** What the chat session sends the client. */
async function session(how, root, sent) {
  let n = 0;
  const inner = { run: async (q) => {
    n += 1;
    q.emit({ kind: 'message', text: `reply ${n}` });
    return { kind: 'end', reason: 'finished', costMicros: 0 };
  } };
  const s = chatSession(inner, { services: ['support'], ask: seat(how),
    config: config(false) });
  // a session reply names the client message it answers
  await withUsage({ root, job: 'J', step: 'chat', message: 'm1',
    role: 'account-manager' }, () => s.run({ first: 'hello', model: 'x',
    emit: (e) => sent.push(e.text) }));
}

/** What a single ask hands back to the code that talks to the client. */
async function single(how, root, sent) {
  const ask = seat(how);
  const r = await chatAsk(ask, { services: ['support'], ask,
    config: config(false), usage: { root, job: 'J' } })({ task: 'q' });
  sent.push(r.text);
}

for (const [road, run] of Object.entries({ session, single })) {
  for (const [name, how] of Object.entries(CASES)) {
    test(`${road}: ${name}: the reply is never sent`, async (t) => {
      const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-unsent-'));
      t.after(() => fs.rmSync(root, { recursive: true, force: true }));
      const sent = [];
      await assert.rejects(run(how, root, sent));
      await assert.rejects(run(how, root, sent));
      assert.deepEqual(sent, []);
    });
  }

  test(`${road}: a confirmed reply is sent`, async (t) => {
    const root = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-unsent-'));
    t.after(() => fs.rmSync(root, { recursive: true, force: true }));
    const sent = [];
    const yes = JSON.stringify({ settled: true, words: 'as read' });
    await run({ read: () => yes }, root, sent);
    assert.equal(sent.length, 1);
  });
}
