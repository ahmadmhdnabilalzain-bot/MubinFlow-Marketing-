// A death anywhere in the loop, between the reply's call leaving, its
// answer and its filing: an answer on file is never bought again, one not
// known is asked at most once more, and the client gets one reply. The
// stand-in record takes one reply for one message, as the real one does.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { chatAsk, chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { withUsage } from './lib/usage.mjs';

const WRITES = ['writeFileSync', 'renameSync', 'appendFileSync'];

/** `at`: the file-system write that dies; 'answer': the run dies with the
 * call gone out and no answer come back; 'send': it dies as the reply is
 * stored, its answer on file. */
async function world(at) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kill-loop-'));
  let calls = 0, writes = 0;
  const stored = new Map();
  const real = Object.fromEntries(WRITES.map((n) => [n, fs[n]]));
  const inner = { run: async (r) => {
    calls += 1;
    if (at === 'answer' && calls === 1) throw new Error('died waiting');
    r.emit({ kind: 'message', text: 'We open at nine.' });
    return { reason: 'finished', turns: 1, costMicros: 0, usage: {} };
  } };
  const session = chatSession(inner, { config: config(true),
    services: ['support'] });
  let dies = at === 'send';
  const store = (e) => {
    if (dies) {
      dies = false;
      throw new Error('died storing');
    }
    if (!stored.has('demo/m1')) stored.set('demo/m1', e.text);
  };
  const run = () => withUsage({ job: 'INT-intake-demo', dir,
    message: 'demo/m1' }, () => session.run({ first: 'hours?',
    emit: store }));
  for (const name of WRITES) {
    fs[name] = (...a) => {
      writes += 1;
      if (writes === at) throw new Error('the process died here');
      return real[name](...a);
    };
  }
  try { await run(); } catch { /* the death */ }
  Object.assign(fs, real);
  const drafts = path.join(dir, 'chat-drafts');
  const onFile = fs.existsSync(drafts)
    && fs.readdirSync(drafts).some((f) => f.endsWith('.json'));
  // a dead process's locks are broken by the next run; this one lives
  for (const f of fs.readdirSync(dir, { recursive: true })) {
    if (/\.lock(\.|$)|^locks$/.test(f)) {
      fs.rmSync(path.join(dir, f), { recursive: true, force: true });
    }
  }
  await run();
  return { calls, writes, onFile, sent: [...stored.values()] };
}

test('a death at any write: no second buy of an answer on file', async () => {
  const { writes } = await world(0);
  for (let at = 1; at <= writes; at += 1) {
    const w = await world(at);
    assert.deepEqual(w.sent, ['We open at nine.'], `write ${at}`);
    assert.ok(w.calls <= (w.onFile ? 1 : 2), `write ${at}: ${w.calls}`);
  }
});

test('a death with the answer on file: bought once, sent once', async () => {
  const w = await world('send');
  assert.ok(w.onFile, 'the answer is filed before anything else is done');
  assert.equal(w.calls, 1);
  assert.deepEqual(w.sent, ['We open at nine.']);
});

test('a death with no answer: asked once more, one reply', async () => {
  const w = await world('answer');
  assert.equal(w.calls, 2);
  assert.deepEqual(w.sent, ['We open at nine.']);
});

test('the ask road: an answer on file is not bought again', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kill-ask-'));
  let drafts = 0, reviews = 0;
  const ask = async (a) => {
    if (a.channel !== 'loop-review') {
      drafts += 1;
      return { costUsd: 0, text: 'We open at nine.' };
    }
    reviews += 1;
    if (reviews === 1) throw new Error('died at the review');
    return { costUsd: 0, text: JSON.stringify({ adjustments: [],
      checked: [...a.task.matchAll(/^## segment (\S+)$/gm)]
        .map((m) => ({ segment: m[1], reason: 'read' })) }) };
  };
  const run = () => chatAsk(ask, { ask, config: config(false),
    services: ['support'], usage: { job: 'INT-intake-demo', dir } })(
    { task: 'hours?' });
  await assert.rejects(run(), /died at the review/);
  assert.equal((await run()).text, 'We open at nine.');
  assert.equal(drafts, 1);
});
