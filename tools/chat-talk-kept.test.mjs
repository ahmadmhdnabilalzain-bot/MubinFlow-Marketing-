// A held reply always has its own row, and a delivered reply is kept for
// the identical whole request only.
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
const temp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'chat-kept-'));

/** A chat whose checker passes where `w.pass`; `w.drafts` is counted. */
function world(usage) {
  const w = { drafts: 0, pass: true };
  const ask = async (a) => {
    const all = `${a.system ?? ''}\n${a.task}`;
    if (/"settled"/.test(all)) {
      return { costUsd: 0, text: w.pass
        ? '{"settled":true,"words":"This may go out."}' : '' };
    }
    if (a.system?.startsWith('Review this')) {
      return { costUsd: 0, text: points };
    }
    w.drafts += 1;
    return { costUsd: 0, text: 'the answer' };
  };
  w.send = (over = {}, task = 'a question') => chatAsk(ask, { ask,
    services: ['support'], config: config(false),
    usage: { ...usage, ...over } })({ task });
  return w;
}

const rows = (dir) => {
  const file = path.join(dir, 'held.json');
  return fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8'))
    .filter((r) => r.kind === 'held') : [];
};

test('held with no job: the row is under the folder, or the client',
  async () => {
    const dir = temp();
    const w = world({ dir });
    w.pass = false;
    await assert.rejects(w.send());
    assert.equal(rows(dir).length, 1);
    const root = temp();
    const c = world({ root, client: 'C-0001' });
    c.pass = false;
    await assert.rejects(c.send());
    assert.equal(rows(path.join(root, 'clients', 'C-0001'))[0].order,
      'C-0001');
  });

test('two chats of one order: two rows, one confirmed leaves the other',
  async () => {
    const dir = temp();
    const a = world({ dir, job: 'INT-two', role: 'client-onboarding' });
    const b = world({ dir, job: 'INT-two', role: 'account-manager' });
    a.pass = false;
    b.pass = false;
    await assert.rejects(a.send());
    await assert.rejects(b.send());
    assert.equal(rows(dir).length, 2);
    for (const f of fs.readdirSync(path.join(dir, 'talks'))) {
      const at = path.join(dir, 'talks', f);
      const talks = JSON.parse(fs.readFileSync(at, 'utf8'));
      for (const x of talks.flatMap(
        (t) => [...t.turns, ...t.calls ?? []])) {
        x.at = new Date(Date.parse(x.at) - 11 * 60_000).toISOString();
      }
      fs.writeFileSync(at, JSON.stringify(talks));
    }
    a.pass = true;
    await a.send();
    assert.equal(rows(dir).length, 1);
  });

test('two pieces with the same words are two talks', async () => {
  const dir = temp();
  const w = world({ dir, job: 'INT-two' });
  w.pass = false;
  await assert.rejects(w.send({ piece: 'p1' }));
  await assert.rejects(w.send({ piece: 'p2' }));
  assert.equal(fs.readdirSync(path.join(dir, 'talks')).length, 2);
  assert.equal(rows(dir).length, 2);
});

test('a delivered reply: the identical request drafts nothing', async () => {
  const w = world({ dir: temp(), job: 'INT-kept' });
  const first = await w.send({ message: 'm1' });
  const again = await w.send({ message: 'm1' });
  assert.equal(again.text, first.text);
  assert.equal(w.drafts, 2, 'the draft and its adjustment, once');
});

test('the same words, another name or changed material: a new draft',
  async () => {
    const w = world({ dir: temp(), job: 'INT-kept' });
    await w.send({ message: 'm1' });
    const one = w.drafts;
    await w.send({ message: 'm2' });
    assert.equal(w.drafts, 2 * one);
    await w.send({ message: 'm2' }, 'a question, with a new price sheet');
    assert.equal(w.drafts, 3 * one);
  });

// the tools road names no message: each request is then its own piece
test('unnamed requests never share an open talk', async () => {
  const dir = temp();
  const w = world({ dir, job: 'INT-two' });
  w.pass = false;
  await assert.rejects(w.send({}, 'translate the first question'));
  await assert.rejects(w.send({}, 'translate the second question'));
  assert.equal(fs.readdirSync(path.join(dir, 'talks')).length, 2);
  assert.equal(rows(dir).length, 2);
});
