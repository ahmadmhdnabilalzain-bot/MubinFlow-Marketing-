// A reply rewritten on a ruling is kept until the checker has read it:
// never thrown away unread, never written a second time.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { questionDecided } from './lib/ruling-model.mjs';

const ORDER = 'Cut it to one line.';
const points = JSON.stringify({ adjustments: [{ what: 'shorter',
  where: 'all', rule: 'support/bar' }], checked: [] });

function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-unread-'));
  const w = { dir, drafts: 0, reads: [], rulings: 0, silent: true };
  const ask = async (a) => {
    const all = `${a.system ?? ''}\n${a.task}`;
    const say = (v) => ({ costUsd: 0, text: JSON.stringify(v) });
    if (/"settled"/.test(all)) {
      if (!all.includes(ORDER)) {
        return say({ settled: false, words: 'Still too long.' });
      }
      w.reads.push(all);
      return w.silent ? { costUsd: 0, text: '' }
        : say({ settled: true, words: 'This may go out.' });
    }
    if (/"stands"/.test(all)) {
      w.rulings += 1;
      // asked to read the rewrite in the silent checker's place: yes
      // what the model door appends to the prompt inside a decision
      return /Read it in their place/.test(questionDecided() ?? '')
        ? say({ stands: true, words: 'This may go out.' })
        : say({ stands: false, words: ORDER });
    }
    if (/"confirmed"/.test(all)) {
      return say({ confirmed: true, words: 'I have it.' });
    }
    if (a.system?.startsWith('Review this')) {
      return { costUsd: 0, text: points };
    }
    w.drafts += 1;
    return { costUsd: 0, text: `answer ${w.drafts}` };
  };
  w.send = () => chatAsk(ask, { ask, services: ['support'],
    config: config(false), usage: { dir, job: 'INT-unread' } })(
    { task: 'a question', message: 'm1' });
  w.talks = () => fs.readdirSync(path.join(dir, 'talks'))
    .map((f) => path.join(dir, 'talks', f));
  w.later = (minutes) => {
    for (const at of w.talks()) {
      const talks = JSON.parse(fs.readFileSync(at, 'utf8'));
      for (const x of talks.flatMap(
        (t) => [...t.turns, ...t.calls ?? []])) {
        x.at = new Date(Date.parse(x.at) - minutes * 60_000).toISOString();
      }
      fs.writeFileSync(at, JSON.stringify(talks));
    }
  };
  return w;
}

test('a silent checker: the rewrite waits and is read when due',
  async () => {
    const w = world();
    await assert.rejects(w.send());
    assert.equal(w.reads.length, 1, 'the ruled rewrite was put to it');
    const made = w.drafts;
    const rewrite = `answer ${made}`;
    assert.ok(w.reads[0].includes(rewrite));
    w.later(11);
    w.silent = false;
    const sent = await w.send();
    assert.equal(w.drafts, made, 'nothing is written a second time');
    assert.ok(w.reads.at(-1).includes(rewrite), 'that one is read');
    assert.equal(sent.text, rewrite);
  });

test('a run before the checker is due loses nothing', async () => {
  const w = world();
  await assert.rejects(w.send());
  const made = w.drafts, rewrite = `answer ${made}`;
  w.silent = false;
  await assert.rejects(w.send());
  assert.equal(w.reads.length, 1, 'nobody is asked before it is due');
  w.later(11);
  const sent = await w.send();
  assert.equal(w.drafts, made, 'nothing is written a second time');
  assert.equal(sent.text, rewrite);
});

// LEDGER 5dp: kept work, and past its wakes the manager has it
test('a checker silent at every wake: the manager is asked of that one',
  async () => {
    const w = world();
    await assert.rejects(w.send());
    const made = w.drafts, ruled = w.rulings;
    for (let n = 0; n < 4; n += 1) {
      w.later(800);
      await w.send().catch(() => {});
    }
    assert.equal(w.drafts, made, 'nothing is written a second time');
    assert.ok(w.rulings > ruled, 'the manager never had it');
  });
