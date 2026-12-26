// An unconfirmed talk on a reply holds it: a later run whose new draft
// draws no review points sends only words the checker has read and passed
// in its own words.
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
  const checker = { silent: false, calls: 0 };
  let run = 1;
  const ask = async (a) => {
    checker.calls += 1;
    const all = `${a.system ?? ''}\n${a.task}`;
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
  const send = () => chatAsk(ask, { ask, services: ['support'],
    config: config(false), usage: { dir },
    onRecord: (r) => seen.records.push(r) })({ task: 'a question' });
  await assert.rejects(send(), /the run stopped/);
  run = 2;
  return { send, seen, dir, checker };
}

test('the new words go out only once the checker passes them', async () => {
  const { send, seen } = await twice(true);
  assert.equal((await send()).text, 'the second answer');
  assert.match(seen.checked.join(''), /the second answer/);
  const talk = seen.records[0].talks[0];
  assert.equal(talk.state, 'confirmed');
  assert.equal(talk.turns.at(-1).text, 'This may go out.');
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
    assert.equal((await send()).text, 'the second answer');
    assert.equal(seen.checked.length, asked + 1);
  });
