// One message, one talk: nothing said about a newer message touches an
// older one's, a death at any file write loses nothing, the sweep and the
// clock carry a held chat talk on with nobody retrying, and a session
// reply names its client message.
import 'tsx';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { markSent, settleChatTalks } from './lib/chat-settle.mjs';
import { chatAsk, chatSession } from './lib/gen-loop-chat.mjs';
import { config } from './lib/gen-loop-testkit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { withOutcome } from './lib/run-outcome.mjs';
import { releaseRow } from './lib/talk-release.mjs';
import { inTurn } from './lib/turn-stop.mjs';
import { withUsage } from './lib/usage.mjs';

const JOB = 'INT-reader';
const points = (w) => JSON.stringify({ adjustments: w.clean ? [] : [{
  what: 'shorter', where: 'all', rule: 'support/bar' }], checked:
  [...String(w.task).matchAll(/^## segment (\S+)$/gm)]
    .map((m) => ({ segment: m[1], reason: 'read' })) });

/** A chat over a job folder. `w.pass`: the checker says yes, else it is
 * silent. Each client message has its own words in the reply. */
function world() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'chat-reader-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'o1', jobNumber: JOB }));
  const w = { dir, file, pass: true, clean: false, calls: 0, sent: [],
    checked: [], asks: [] };
  const ask = async (a) => {
    w.calls += 1;
    const all = `${a.system ?? ''}\n${a.task}`;
    if (/"settled"/.test(all)) {
      w.checked.push(all);
      return { costUsd: 0, text: w.pass
        ? '{"settled":true,"words":"This may go out."}' : '' };
    }
    if (a.system?.startsWith('For each client message')) {
      const ids = [...a.task.matchAll(/^([\w/]+): /gm)].map((m) => m[1]);
      const answered = Object.fromEntries(ids.map((id) =>
        [id, !w.leaves?.(id)]));
      return { costUsd: 0, text: JSON.stringify({ answered, words:
        Object.values(answered).every(Boolean) ? 'All are answered.'
          : 'The first question has no answer.' }) };
    }
    // a drafted or adjusted answer is words, as a client reads them
    if (a.work === 'draft' || a.work === 'adjust') {
      return { costUsd: 0, text: 'Our hours are nine to six.' };
    }
    return { costUsd: 0, text: points({ ...w, task: a.task }) };
  };
  const inner = { run: async (r) => {
    w.calls += 1;
    w.asks.push(r.first);
    const about = /ASKED ([\w?]+)/.exec(r.first)?.[1] ?? '';
    r.emit({ kind: 'message', text: `reply about ${about}` });
    return { reason: 'finished', turns: 1, costMicros: 0, usage: {} };
  } };
  w.chat = { ask, config: config(false) };
  const session = chatSession(inner, { ask, services: ['support'],
    config: config(false) });
  // the desk: the turn, then the reply stored, then marked sent
  w.send = async (message, text, { messages, texts } = {}) => {
    const turn = { message, messages, texts };
    try {
      const end = await inTurn(turn, () => withUsage({ job: JOB,
        step: 'chat', role: 'account-manager', dir }, () => session.run({
        first: `ASKED ${text}`, emit: (e) => w.sent.push(e.text) })));
      await markSent(dir, turn.answered ?? [message]);
      return end.reason;
    } catch (e) {
      w.why = e.message;
      return 'held';
    }
  };
  w.rows = () => openRows(file, JOB);
  w.talks = () => (fs.existsSync(path.join(dir, 'talks'))
    ? fs.readdirSync(path.join(dir, 'talks')).filter((f) =>
      f.endsWith('.json')).flatMap((f) => JSON.parse(
      fs.readFileSync(path.join(dir, 'talks', f), 'utf8'))) : []);
  return w;
}

const at = (t, ms) => t.mock.timers.setTime(ms);
const START = Date.parse('2026-12-01T08:00:00Z');
// `check` is the case itself: its assertions are the test's
const clocked = (name, check) => test(name, async (t) => {
  t.mock.timers.enable({ apis: ['Date'], now: START });
  await check(t);
});

clocked('a newer message never ends an older held talk', async (t) => {
  const w = world();
  w.pass = false;
  assert.equal(await w.send('m1', 'hours?'), 'held');
  at(t, START + 11 * 60_000);
  w.pass = true;
  w.clean = true;
  assert.equal(await w.send('m2', 'price?'), 'finished');
  assert.deepEqual(w.sent, ['reply about price?']);
  assert.equal(w.rows().length, 1, 'the older one still stands');
  assert.equal(w.talks().filter((x) => x.state !== 'confirmed').length, 1);
  w.clean = false;
  assert.equal(await w.send('m1', 'hours?'), 'finished');
  assert.deepEqual(w.sent.at(-1), 'reply about hours?');
  assert.deepEqual(w.rows(), []);
});

clocked('a newer question is answered while an older is held', async (t) => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  at(t, START + 60_000);
  w.pass = true;
  assert.equal(await w.send('m2', 'price?'), 'finished');
});

clocked('one reply made for both closes both, told so', async (t) => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  // the older talk's seat was silent: it is due ten minutes after
  at(t, START + 11 * 60_000);
  w.pass = true;
  w.clean = true;
  assert.equal(await w.send('m2', 'both?', { messages: ['m1', 'm2'] }),
    'finished');
  assert.match(w.checked.at(-1), /answers the client messages m1, m2/);
  assert.deepEqual(w.rows(), []);
  assert.ok(w.talks().every((x) => x.state === 'confirmed'));
});

test('a session reply names its client message, or nothing is bought',
  async () => {
    const w = world();
    const run = () => withUsage({ job: JOB, dir: w.dir }, () => chatSession(
      { run: async () => { w.calls += 1; } }, { ask: async () => {
        w.calls += 1; }, services: ['support'], config: config(false) })
      .run({ first: 'yes', emit: () => {} }));
    await assert.rejects(run(), /names no client message/);
    assert.equal(w.calls, 0);
  });

clocked('the sweep and the clock settle a held chat, nobody retrying',
  async (t) => {
    const w = world();
    w.pass = false;
    await w.send('m1', 'hours?');
    // the death at the row's own write: no row
    fs.writeFileSync(w.file, JSON.stringify({ orderId: 'o1',
      jobNumber: JOB }));
    fs.rmSync(path.join(w.dir, 'held.json'), { force: true });
    at(t, START + 11 * 60_000);
    const got = await withOutcome(w.file, async () => ({ ok: false,
      message: 'a step stopped' }), JOB);
    assert.equal(got.code, 'held');
    assert.equal(got.held.length, 1);
    assert.equal(got.held[0].clock, true);
    w.pass = true;
    const release = (chat) => releaseRow(w.file, JOB, { matter:
      got.held[0].matter, words: '', by: 'clock', clock: true }, { chat });
    await release(w.chat);
    assert.deepEqual(w.sent, [], 'the sweep has no road to the client');
    assert.match(w.rows()[0].why, /passed, not sent/);
    // the sending road: the message is run again, once
    assert.equal(await w.send('m1', 'hours?'), 'finished');
    assert.deepEqual(w.sent, ['reply about hours?']);
    assert.deepEqual(w.rows(), []);
    assert.ok(w.talks().every((x) => x.sent));
  });

clocked('what cannot be told is never nothing held', async (t) => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  const [row] = w.rows();
  const release = (chat) => releaseRow(w.file, JOB, { matter: row.matter,
    words: '', by: 'clock', clock: true }, { chat });
  at(t, START + 11 * 60_000);
  await release({ ask: w.chat.ask, config: config(true) });
  assert.equal(w.rows().length, 1, 'the review hold switched on again');
  fs.rmSync(path.join(w.dir, 'chat-drafts'), { recursive: true });
  await release(w.chat);
  assert.equal(w.rows().length, 1, 'the drafts gone');
});

clocked('a passed reply goes out first, then the newer one', async (t) => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  const [row] = w.rows();
  at(t, START + 11 * 60_000);
  w.pass = true;
  await releaseRow(w.file, JOB, { matter: row.matter, words: '',
    by: 'clock', clock: true }, { chat: w.chat });
  const both = { messages: ['m1', 'm2'], texts: ['hours?', 'price?'] };
  assert.equal(await w.send('m2', 'price?', both), 'finished');
  assert.deepEqual(w.sent, ['reply about hours?'], 'the passed one, as is');
  assert.deepEqual(w.rows(), []);
  w.clean = true;
  assert.equal(await w.send('m2', 'price?'), 'finished');
  assert.deepEqual(w.sent, ['reply about hours?', 'reply about price?']);
});

clocked('nothing passed: every waiting message is asked and answered',
  async (t) => {
    const w = world();
    w.pass = false;
    await w.send('m1', 'hours?');
    // the older talk's seat was silent: it is due ten minutes after
    at(t, START + 11 * 60_000);
    w.pass = true;
    w.clean = true;
    let left = 1;
    w.leaves = (id) => id === 'm1' && left-- > 0;
    const both = { messages: ['m1', 'm2'], texts: ['hours?', 'price?'] };
    assert.equal(await w.send('m2', 'price?', both), 'finished');
    assert.match(w.asks.at(-2), /m1: hours\?\nm2: price\?/);
    assert.match(w.asks.at(-1), /The first question has no answer/);
  });

clocked('a reply that leaves a message out is not sent', async (t) => {
  const w = world();
  w.clean = true;
  w.leaves = (id) => id === 'm1';
  at(t, START);
  const both = { messages: ['m1', 'm2'], texts: ['hours?', 'price?'] };
  assert.equal(await w.send('m2', 'price?', both), 'held');
  assert.match(w.why, /nothing is sent/);
  assert.deepEqual(w.sent, []);
});

clocked('a switch held by a person: the row says so', async (t) => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  const [row] = w.rows();
  at(t, START + 11 * 60_000);
  const calls = w.calls;
  await releaseRow(w.file, JOB, { matter: row.matter, words: '',
    by: 'clock', clock: true }, { chat: { ask: w.chat.ask,
    config: config(true) } });
  assert.equal(w.calls, calls, 'nobody is asked');
  assert.match(w.rows()[0].why, /held by a person's switch/);
  w.pass = true;
  await releaseRow(w.file, JOB, { matter: row.matter, words: '',
    by: 'clock', clock: true }, { chat: w.chat });
  assert.match(w.rows()[0].why, /passed, not sent/);
});

test('a lost draft comes back from its talk: checked, nothing bought',
  async () => {
    const w = world();
    w.pass = false;
    const run = () => withUsage({ job: JOB, dir: w.dir, message: 'm1' },
      () => chatAsk(w.chat.ask, { ...w.chat, services: ['support'] })(
        { task: 'ASKED hours?' }));
    await assert.rejects(run());
    fs.rmSync(path.join(w.dir, 'chat-drafts'), { recursive: true });
    const talks = w.talks()[0];
    for (const x of [...talks.turns, ...talks.calls ?? []]) {
      x.at = new Date(Date.parse(x.at) - 11 * 60_000).toISOString();
    }
    const at1 = path.join(w.dir, 'talks', fs.readdirSync(
      path.join(w.dir, 'talks'))[0]);
    fs.writeFileSync(at1, JSON.stringify([talks]));
    w.pass = true;
    const before = w.calls;
    const [got] = await settleChatTalks(w.dir, w.chat);
    assert.equal(got.state, 'confirmed');
    assert.equal(w.calls, before + 1, 'the confirmation only');
    await run();
    const calls = w.calls;
    await run();
    assert.equal(w.calls, calls, 'nothing drafted again');
  });

clocked('the held row says where the draft lies', async () => {
  const w = world();
  w.pass = false;
  await w.send('m1', 'hours?');
  const [row] = w.rows();
  const draft = /chat-drafts\/chat-[0-9a-f]+\.json/.exec(row.why)?.[0];
  assert.ok(draft && fs.existsSync(path.join(w.dir, draft)), row.why);
});

test('two asks at once of one message lose no talk', async () => {
  const w = world();
  w.pass = false;
  await Promise.all([w.send('m1', 'hours?'), w.send('m1', 'hours?')]);
  assert.equal(w.talks().length, 1);
  assert.equal(w.rows().length, 1);
});

/** Dies at write `n` of the run: that write and every later one throws
 * from the file system, until the run is over. */
function dieAt(n) {
  let writes = 0;
  const real = {};
  const names = ['writeFileSync', 'renameSync', 'appendFileSync',
    'rmSync'];
  for (const name of names) {
    real[name] = fs[name];
    fs[name] = (...a) => {
      writes += 1;
      // a dead process writes nothing more
      if (writes >= n) throw new Error('the process died here');
      return real[name](...a);
    };
  }
  const back = () => {
    for (const k of names) fs[k] = real[k];
    return writes >= n;
  };
  back.dead = () => writes >= n;
  return back;
}

const rmNow = fs.rmSync;

/** The locks a dead process left go: a real next run breaks each by the
 * dead pid, and this pid lives. */
const unlock = (w) => {
  for (const f of fs.readdirSync(w.dir, { recursive: true })) {
    if (/\.lock(\.|$)|^locks$/.test(f)) {
      rmNow(path.join(w.dir, f), { recursive: true, force: true });
    }
  }
  // and the talks it leased, which this living pid would seem to hold
  const leases = path.join(os.tmpdir(), '.talk-leases');
  for (const f of fs.existsSync(leases) ? fs.readdirSync(leases) : []) {
    if (f.includes(`.${process.pid}.`)) {
      rmNow(path.join(leases, f), { force: true });
    }
  }
};

for (const both of [false, true]) {
  clocked(`a death at any write, ${both ? 'one reply for both'
    : 'two messages open'}: the client gets each`, async (t) => {
    for (let n = 1; ; n += 1) {
      at(t, START);
      const w = world();
      const back = dieAt(n);
      w.pass = false;
      await w.send('m1', 'hours?');
      // what ran after the death is another process: it writes again
      if (back.dead()) back();
      unlock(w);
      const second = both ? { messages: ['m1', 'm2'] } : {};
      await w.send('m2', 'price?', second);
      const died = back();
      // a dead process's lock is broken by the next run; this one lives
      unlock(w);
      // an asking cut off by the death is used: the clock asks at its next
      w.pass = true;
      const ids = both ? [['m2', 'price?']]
        : [['m1', 'hours?'], ['m2', 'price?']];
      for (const [id, text] of ids) {
        let got = 'held';
        for (let wake = 1; got === 'held' && wake <= 3; wake += 1) {
          at(t, START + wake * 7 * 3_600_000);
          got = await w.send(id, text, second);
        }
        assert.equal(got, 'finished', `write ${n}: ${w.why}`);
        assert.ok(w.sent.includes(`reply about ${text}`),
          `write ${n}: the client got ${w.sent}`);
      }
      assert.deepEqual(w.rows(), [], `write ${n}`);
      const bought = w.calls;
      for (const [id, text] of ids) {
        assert.equal(await w.send(id, text, second), 'finished',
          `write ${n}: asked again: ${w.why}`);
      }
      assert.equal(w.calls, bought, `write ${n}: delivered, not drafted`);
      if (!died) break;
      // a locked write is several file writes
      assert.ok(n < 300, 'the writes end');
    }
  });
}
