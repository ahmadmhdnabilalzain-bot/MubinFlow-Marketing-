// After a ruling against it, the changed piece goes to the one who asked,
// who takes it or not in their own words: chat-reply and loop-review. Both
// pieces are words, so no paid make bounds them: two tries, the manager is
// asked, one more, then the matter is held.
import 'tsx';
import { test } from 'node:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import assert from 'node:assert/strict';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { generate } from './lib/gen-loop.mjs';
import { config, fakeModel, fakeRender, job }
  from './lib/gen-loop-testkit.mjs';
import { had, ruled } from './lib/had-testkit.mjs';

const RULING = 'Say it shorter.';
const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'account-manager/bar' }], checked: [] });
// the asker is never content before the ruling; `after` is its word on the
// ruled work
// held after the third try, each with the asker's own words; no fourth
const HELD = /ruled and not acted on \(try 1: It is still too long\.; try 2: /;
const yesNo = (settled) => JSON.stringify({ settled,
  words: settled ? 'Taken as it now is.' : 'It is still too long.' });

/** The asker repeats its words, so its wait runs on through each new
 * matter: the clock stands past it by the time it is next asked. */
const later = (t) => t?.mock.timers.tick(360 * 60_000);

async function chat(after, t) {
  const seen = { checked: [], records: [], ruled: false, rulings: 0 };
  const ask = async (a) => {
    let text = JSON.stringify(a).includes(RULING) ? 'the short answer'
      : 'the answer';
    const all = `${a.system ?? ''}\n${a.task}`;
    if (/"settled"/.test(all)) {
      if (seen.ruled) seen.checked.push(all);
      later(t);
      text = yesNo(seen.ruled && after);
    } else if (a.system?.startsWith('Review this')) text = points;
    else if (a.system?.startsWith('Rule on')) {
      seen.ruled = true;
      seen.rulings += 1;
      text = ruled(RULING, false);
    } else if (a.system?.includes('you have this ruling')) {
      text = had('I have it.');
    }
    return { text, costUsd: 0, model: a.model };
  };
  // a chat with no job is told on the client's own record
  const usage = { client: 'C-0001',
    root: fs.mkdtempSync(path.join(os.tmpdir(), 'chat-')) };
  const run = chatAsk(ask, { ask, config: config(false), usage,
    onRecord: (r) => seen.records.push(r) })({ task: 'a question' });
  return { run, seen };
}

test('chat reply: the reviewer reads the ruled reply and takes it',
  async () => {
    const { run, seen } = await chat(true);
    assert.equal((await run).text, 'the short answer');
    assert.match(seen.checked.join(''), /the short answer/);
    const last = seen.records[0].talks[0].turns.filter((x) =>
      x.kind === 'confirm').at(-1);
    assert.equal(last.text, 'Taken as it now is.');
  });

test('chat reply: a no on the ruled reply keeps it unsent', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const { run, seen } = await chat(false, t);
  await assert.rejects(run, (e) => HELD.test(e.message)
    && /try 3: /.test(e.message) && !/try 4/.test(e.message));
  assert.equal(seen.checked.length, 3);
  assert.equal(seen.rulings, 2);
});

async function loop(after, t) {
  const seen = { checked: [], ruled: false, rulings: 0, makes: 0 };
  const model = fakeModel({
    confirm: (c) => {
      if (seen.ruled) seen.checked.push(String(c.task));
      later(t);
      return yesNo(seen.ruled && after);
    },
    rule: () => {
      seen.ruled = true;
      seen.rulings += 1;
      return ruled(RULING, false);
    },
    adjust: (c) => {
      const onRuling = String(c.task).includes(RULING);
      if (onRuling) seen.makes += 1;
      return JSON.stringify({ outcomes: [{ index: 0, status: 'applied' }],
        text: onRuling ? 'draft v3' : 'draft v2' });
    } });
  const run = generate(job(), { config: config(false), model,
    render: fakeRender() });
  return { run, seen };
}

test('loop review: the reviewer reads the ruled draft and takes it',
  async () => {
    const { run, seen } = await loop(true);
    const made = await run;
    assert.match(seen.checked.join(''), /draft v3/);
    assert.equal(made.record.talks[0].turns.filter((x) =>
      x.kind === 'confirm').at(-1).text, 'Taken as it now is.');
  });

test('loop review: a no on the ruled draft holds the piece', async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: Date.now() });
  const { run, seen } = await loop(false, t);
  await assert.rejects(run, (e) => HELD.test(e.message)
    && /try 3: /.test(e.message) && !/try 4/.test(e.message));
  assert.equal(seen.makes, 3);
  assert.equal(seen.checked.length, 3);
  assert.equal(seen.rulings, 2);
});
