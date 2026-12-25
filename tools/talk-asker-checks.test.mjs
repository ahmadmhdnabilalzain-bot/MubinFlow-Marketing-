// After a ruling against it, the changed piece goes to the one who asked,
// who takes it or not in their own words: chat-reply and loop-review.
import 'tsx';
import { test } from 'node:test';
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
const yesNo = (settled) => JSON.stringify({ settled,
  words: settled ? 'Taken as it now is.' : 'It is still too long.' });

async function chat(after) {
  const seen = { checked: [], records: [], ruled: false };
  const ask = async (a) => {
    let text = JSON.stringify(a).includes(RULING) ? 'the short answer'
      : 'the answer';
    const all = `${a.system ?? ''}\n${a.task}`;
    if (/"settled"/.test(all)) {
      if (seen.ruled) seen.checked.push(all);
      text = yesNo(seen.ruled && after);
    } else if (a.system?.startsWith('Review this')) text = points;
    else if (a.system?.startsWith('Rule on')) {
      seen.ruled = true;
      text = ruled(RULING, false);
    } else if (a.system?.includes('you have this ruling')) {
      text = had('I have it.');
    }
    return { text, costUsd: 0, model: a.model };
  };
  const run = chatAsk(ask, { ask, config: config(false),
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

test('chat reply: a no on the ruled reply keeps it unsent', async () => {
  const { run, seen } = await chat(false);
  await assert.rejects(run, /talk/);
  assert.equal(seen.checked.length, 1);
});

async function loop(after) {
  const seen = { checked: [], ruled: false };
  const model = fakeModel({
    confirm: (c) => {
      if (seen.ruled) seen.checked.push(String(c.task));
      return yesNo(seen.ruled && after);
    },
    rule: () => {
      seen.ruled = true;
      return ruled(RULING, false);
    },
    adjust: (c) => JSON.stringify({ outcomes: [{ index: 0,
      status: 'applied' }],
    text: String(c.task).includes(RULING) ? 'draft v3' : 'draft v2' }) });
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

test('loop review: a no on the ruled draft holds the piece', async () => {
  const { run, seen } = await loop(false);
  await assert.rejects(run, /talk/);
  assert.equal(seen.checked.length, 1);
});
