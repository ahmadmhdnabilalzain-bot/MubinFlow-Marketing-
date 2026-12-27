// An unconfirmed talk on a reply holds it: the same message asks only the
// open question on the kept draft. A newer message has its own draft and
// talk, and nothing said about it touches the older one.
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
/** A review with nothing to adjust, each segment of its task read. */
const clean = (task) => JSON.stringify({ adjustments: [], checked:
  [...String(task).matchAll(/^## segment (\S+)$/gm)]
    .map((m) => ({ segment: m[1], reason: 'read' })) });

/** Run 1 dies as the checker is asked, leaving the talk unconfirmed. Run
 * 2 draws no review points; `passes` is the checker's word on it. */
async function twice(passes) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-hold-'));
  const seen = { checked: [], records: [] };
  const checker = { silent: false, calls: 0, prompts: [] };
  let run = 1;
  const ask = async (a) => {
    checker.calls += 1;
    const all = `${a.system ?? ''}\n${a.task}`;
    checker.prompts.push(all);
    let text = run === 1 ? 'the first answer' : 'the second answer';
    if (/"settled"/.test(all)) {
      if (run === 1) throw new Error('the run stopped');
      seen.checked.push(all);
      if (checker.silent) return { text: '', costUsd: 0, model: a.model };
      text = JSON.stringify({ settled: passes,
        words: passes ? 'This may go out.' : 'Still too long.' });
    } else if (a.system?.startsWith('Review this')) {
      text = run === 1 ? points : clean(a.task);
    }
    return { text, costUsd: 0, model: a.model };
  };
  const send = (task = 'a question', message = 'm1') => chatAsk(ask, { ask,
    services: ['support'], config: config(false), usage: { dir, message },
    onRecord: (r) => seen.records.push(r) })({ task });
  await assert.rejects(send(), /the run stopped/);
  run = 2;
  return { send, seen, dir, checker };
}

test('a newer message has its own talk; the older one stays', async () => {
  const { send, seen } = await twice(true);
  assert.equal((await send('and another', 'm2')).text, 'the second answer');
  assert.deepEqual(seen.records[0].talks, []);
  assert.equal(seen.checked.length, 0, 'nothing is asked of the older');
});

test('the same message again: only the open question is asked', async () => {
  const { send, seen, checker } = await twice(true);
  const calls = checker.calls;
  assert.equal((await send()).text, 'the first answer');
  assert.equal(checker.calls, calls + 1, 'the confirmation, nothing else');
  assert.match(seen.checked.join(''), /the first answer/);
  assert.equal(seen.records[0].talks.length, 1);
});

test('words the checker does not pass are not sent', async () => {
  const { send, seen } = await twice(false);
  await assert.rejects(send());
  assert.ok(seen.checked.length > 0);
  assert.deepEqual(seen.records, []);
});

/** The talk on file, every turn moved `min` minutes into the past. */
function age(dir, min) {
  const file = fs.readdirSync(path.join(dir, 'talks'))
    .map((f) => path.join(dir, 'talks', f))[0];
  const talks = JSON.parse(fs.readFileSync(file, 'utf8'));
  for (const t of talks) {
    for (const x of t.turns) {
      x.at = new Date(Date.parse(x.at) - min * 60_000).toISOString();
    }
  }
  fs.writeFileSync(file, JSON.stringify(talks));
}

test('a silent checker: nothing sent until the clock asks it again',
  async () => {
    const { send, seen, dir, checker } = await twice(true);
    checker.silent = true;
    await assert.rejects(send());
    const asked = seen.checked.length;
    checker.silent = false;
    // not yet due: no call at all, so a desk that retries pays nothing
    const calls = checker.calls;
    await assert.rejects(send(), /nothing is sent/);
    assert.equal(checker.calls, calls);
    age(dir, 11);
    const before = checker.calls;
    assert.equal((await send()).text, 'the first answer');
    assert.equal(checker.calls, before + 1, 'a wake buys only the check');
    assert.equal(seen.checked.length, asked + 1);
  });

test('ten wakes of a silent checker buy ten checks and nothing else',
  async () => {
    const { send, dir, checker } = await twice(true);
    checker.silent = true;
    await assert.rejects(send());
    const before = checker.calls;
    for (let n = 0; n < 10; n += 1) {
      age(dir, 420);
      await assert.rejects(send());
    }
    assert.equal(checker.calls, before + 10);
  });

test('words the checker has judged are not put to it again, ten wakes',
  async () => {
    const { send, dir, checker } = await twice(false);
    await assert.rejects(send());
    const before = checker.prompts.length;
    for (let n = 0; n < 10; n += 1) {
      age(dir, 420);
      await assert.rejects(send());
    }
    const asked = checker.prompts.slice(before);
    // only the manager, who has not answered, is asked on the clock
    assert.equal(asked.length, 10);
    assert.ok(asked.every((t) => t.includes('"stands"')));
  });

test('a new message from the client is drafted anew', async () => {
  const { dir, checker } = await twice(true);
  const before = checker.calls;
  const ask = async (a) => {
    checker.calls += 1;
    return { text: a.system?.startsWith('Review this') ? clean(a.task)
      : 'a new answer', costUsd: 0, model: a.model };
  };
  const r = await chatAsk(ask, { ask, services: ['support'],
    config: config(false), usage: { dir } })({ task: 'another question' });
  assert.equal(r.text, 'a new answer');
  assert.ok(checker.calls > before);
});

test('no folder to keep the talk in: nothing is bought or sent', async () => {
  let calls = 0;
  const ask = async () => { calls += 1; return { text: 'x', costUsd: 0 }; };
  await assert.rejects(chatAsk(ask, { ask, services: ['support'],
    config: config(false) })({ task: 'a question' }), /no folder/);
  assert.equal(calls, 0);
});
