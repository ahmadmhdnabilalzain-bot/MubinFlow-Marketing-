// A caller with no reading function: its answer is filed unread at once,
// given back once to a later run, and kept for good only when that run
// went on. A bad one costs one free repeat at most and never sticks.
import 'tsx';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { claudeAsk } from './lib/claude-ask.mjs';
import { writeCap, withUsage } from './lib/usage.mjs';
import { answeredMedia, command, hasFile } from './lib/paid-answers.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';
import { openRows } from './lib/held-rows.mjs';
import { releaseRow } from './lib/talk-release.mjs';

const dir = tempDir('paid-unread-');
const calls = path.join(dir, 'calls');
fs.mkdirSync(path.join(dir, 'bin'));
fs.writeFileSync(calls, '');
// the stand-in answers "answer N", N its own run number
fs.writeFileSync(path.join(dir, 'bin', 'claude'), `#!/usr/bin/env node
const fs = require("fs");
const a = process.argv.slice(2);
process.stdin.resume();
process.stdin.on("end", () => {
  fs.appendFileSync(${JSON.stringify(calls)}, "x");
  const n = fs.readFileSync(${JSON.stringify(calls)}, "utf8").length;
  console.log(JSON.stringify({ type: "result", total_cost_usd: 0.01,
    result: "answer " + n, session_id: "s", usage: {},
    modelUsage: { [a[a.indexOf("--model") + 1]]: {} } }));
});
`, { mode: 0o755 });
process.env.PATH = `${path.join(dir, 'bin')}${path.delimiter}${
  process.env.PATH}`;
process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
process.env.MF_WARM_FILE = path.join(dir, 'warm.json');
writeCap(path.join(dir, 'jobs', 'internal', 'INT-unread'), 100);

const bought = () => fs.readFileSync(calls, 'utf8').length;
const spent = async (fn) => {
  const was = bought();
  const out = await fn();
  return [bought() - was, out];
};
const at = (step, role = 'logo-designer') => ({ job: 'INT-unread', step,
  role, service: 'logo-and-identity' });
const ask = (step, task = 'Name one bakery.') => withUsage(at(step),
  () => claudeAsk({ model: 'claude-sonnet-5-6', system: 'You answer.',
    task, work: 'draft' }));
const heldErr = () => Object.assign(new Error('held'), { held: true });
const run = (fn, end = 'well') => command(async () => {
  const out = await fn();
  if (end === 'held') throw heldErr();
  if (end === 'throw') throw new Error('refused');
  return out;
}).catch(() => {});
const times = async (fn, ends) => {
  const out = [];
  for (const end of ends) out.push((await spent(() => run(fn, end)))[0]);
  return out;
};

test('held runs: paid once, however often it runs again', async () => {
  const one = () => ask('held');
  assert.deepEqual(await times(one, ['held', 'held', 'held', 'held']),
    [1, 0, 0, 0]);
});

test('a throw with it as the last answer: one free repeat, bought once more',
  async () => {
    const one = () => ask('bad');
    // bought anew once: after that the fault is not paid for
    assert.deepEqual(await times(one, ['throw', 'throw', 'throw', 'throw',
      'well', 'well']), [1, 0, 1, 0, 0, 0]);
  });

test('the same run asking again buys, and never gets the unread one back',
  async () => {
    let got;
    const twice = async () => {
      const a = await ask('twice');
      const b = await ask('twice');
      got = [a.text, b.text];
    };
    assert.deepEqual(await times(twice, ['held']), [2]);
    assert.notEqual(got[0], got[1]);
    const first = got;
    assert.deepEqual(await times(twice, ['held']), [0]);
    assert.deepEqual(got, first);
  });

test('a later door call proves the answer: a throw after it keeps it',
  async () => {
    const two = async () => {
      await ask('prove', 'One.');
      await ask('prove', 'Two.');
    };
    // run 2 reads One (proved by Two) and Two, then fails: Two is suspect
    assert.deepEqual(await times(two, ['throw', 'throw', 'well', 'well']),
      [2, 0, 1, 0]);
  });

test('parallel asks are all in flight: a throw leaves each suspect',
  async () => {
    const both = () => Promise.all([ask('par', 'A.'), ask('par', 'B.')]);
    assert.deepEqual(await times(both, ['throw', 'throw', 'well']),
      [2, 0, 2]);
  });

test('a run killed after being given the answer: bought anew', () => {
  const script = path.join(dir, 'killed.mjs');
  const lib = `${import.meta.dirname}/lib`;
  fs.writeFileSync(script, `import { claudeAsk } from '${lib}/claude-ask.mjs';
import { withUsage } from '${lib}/usage.mjs';
import { command } from '${lib}/paid-answers.mjs';
await command(async () => {
  await withUsage({ job: 'INT-unread', step: 'kill', role: 'logo-designer',
    service: 'logo-and-identity' }, () => claudeAsk({ model:
    'claude-sonnet-5-6', system: 'You answer.', task: 'Kill me.',
    work: 'draft' }));
  if (process.argv[2] === 'die') process.kill(process.pid, 'SIGKILL');
});
`);
  const child = (end) => {
    const was = bought();
    spawnSync(process.execPath, ['--import', 'tsx', script, end],
      { env: process.env, cwd: path.resolve(import.meta.dirname, '..') });
    return bought() - was;
  };
  // bought and killed; given once and killed; bought anew
  assert.deepEqual([child('die'), child('die'), child('well'),
    child('well')], [1, 0, 1, 0]);
});

test('a picture is filed when its bytes arrive, whatever follows',
  async () => {
    let paid = 0;
    const buy = () => withUsage(at('pic'), () => answeredMedia({ p: 'x' },
      async () => {
        paid += 1;
        return { ok: true, files: [new Uint8Array([paid])] };
      }, hasFile));
    await run(buy, 'throw');
    await run(buy, 'well');
    assert.equal(paid, 1);
  });

// A judges bad but only after B was asked: B's call proves it, so only the
// two runs that throw and buy nothing renew it
test('a bad answer proved by a later call is renewed, once', async () => {
  const seen = [];
  const batch = async () => {
    const a = await ask('judged', 'First.');
    await ask('judged', 'Second.');
    seen.push(a.text);
    if (a.text === seen[0]) throw new Error('the first is no good');
  };
  const counts = await times(batch, Array(8).fill('well'));
  assert.equal(seen.at(-1) === seen[0], false, `seen ${seen}`);
  assert.equal(counts.slice(-2).join(), '0,0');
});

test('a fault of another kind, every run for ten: the clean run and one '
  + 'renewal at most', async () => {
  const two = async () => {
    await ask('always', 'One.');
    await ask('always', 'Two.');
    throw new Error('a file is missing');
  };
  const counts = await times(two, Array(10).fill('well'));
  const total = counts.reduce((a, b) => a + b, 0);
  assert.ok(total <= 4, `${total} bought in ten runs: ${counts}`);
  assert.deepEqual(counts.slice(6), [0, 0, 0, 0]);
});

test('a held end and a killed run count for nothing', async () => {
  const two = async () => {
    await ask('quiet', 'One.');
    await ask('quiet', 'Two.');
  };
  assert.deepEqual(await times(two, ['held', 'held', 'held', 'held']),
    [2, 0, 0, 0]);
});

test('a kept answer cut short is set aside and bought once more', async () => {
  const one = () => ask('cut');
  assert.deepEqual(await times(one, ['well']), [1]);
  const folder = path.join(dir, 'jobs', 'internal', 'INT-unread', 'answers');
  const newest = fs.readdirSync(folder).map((n) => path.join(folder, n))
    .sort((a, b) => fs.statSync(b).mtimeMs - fs.statSync(a).mtimeMs)[0];
  fs.writeFileSync(newest, fs.readFileSync(newest, 'utf8').slice(0, 20));
  const said = [];
  const warn = console.warn;
  console.warn = (line) => said.push(line);
  try {
    assert.deepEqual(await times(one, ['well', 'well']), [1, 0]);
  } finally { console.warn = warn; }
  assert.equal(said.length, 1);
  assert.match(said[0], /cannot be read/);
  // nothing is deleted: the cut file stands under another name
  assert.equal(fs.readdirSync(folder).filter((n) => n.startsWith(
    `${path.basename(newest)}.unreadable-`)).length, 1);
});

test('a broken answer is held, then bought anew by the clock until one can '
  + 'be read', async () => {
  const Real = Date.now;
  let ahead = 0;
  Date.now = () => Real() + ahead;
  try {
    const one = () => ask('clock');
    const hour = 3_600_000;
    const counts = async (n) => (await times(one, Array(n).fill('throw')))
      .reduce((a, b) => a + b, 0);
    assert.equal(await counts(6), 2);
    // each later buy waits longer: ten minutes, an hour, then six hours
    for (const [wait, next] of [[11 * 60_000, 1], [30 * 60_000, 0],
      [hour, 1], [2 * hour, 0], [7 * hour, 1], [200 * hour, 1]]) {
      ahead += wait;
      assert.equal(await counts(3), next, `after ${wait}`);
    }
    // the provider is well again: the next buy is the one that holds
    ahead += 7 * hour;
    assert.deepEqual(await times(one, ['well', 'well', 'well']).then((c) =>
      c.reduce((a, b) => a + b, 0)), 1);
  } finally { Date.now = Real; }
});

test('a second broken answer files one held row; the ask is then later '
  + 'until the row is released', async () => {
  const folder = path.join(dir, 'jobs', 'internal', 'INT-unread');
  const orderFile = path.join(folder, 'order.json');
  const rows = () => openRows(orderFile, 'INT-unread')
    .filter((r) => r.matter.startsWith('answer row '));
  const caught = [];
  const one = () => ask('row').catch((e) => { caught.push(e); throw e; });
  const throwing = () => times(one, ['throw']).then((c) => c[0]);
  // bought, given, bought anew, given, and that one is proved broken too
  const seen = [];
  for (let i = 0; i < 6; i += 1) seen.push(await throwing());
  assert.equal(seen.reduce((a, b) => a + b, 0), 2);
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /two runs.*asked again/i);
  // later, not the end: nothing bought, and the error says held
  assert.equal(await throwing(), 0);
  assert.ok(caught.at(-1).held, caught.at(-1).message);
  assert.equal(rows().length, 1);
  await releaseRow(orderFile, 'INT-unread', { matter: rows()[0].matter,
    words: 'Ask it now.', by: 'account-manager' });
  assert.equal(rows().length, 0);
  assert.deepEqual(await times(one, ['well']), [1]);
  assert.equal(rows().length, 0);
});

test('the first read answer takes the row off', async () => {
  const folder = path.join(dir, 'jobs', 'internal', 'INT-unread');
  const orderFile = path.join(folder, 'order.json');
  const rows = () => openRows(orderFile, 'INT-unread')
    .filter((r) => r.matter.startsWith('answer off '));
  const Real = Date.now;
  let ahead = 0;
  Date.now = () => Real() + ahead;
  try {
    const one = () => ask('off');
    for (let i = 0; i < 6; i += 1) await times(one, ['throw']);
    assert.equal(rows().length, 1);
    ahead = 11 * 60_000;
    assert.deepEqual(await times(one, ['well']), [1]);
    assert.equal(rows().length, 0);
  } finally { Date.now = Real; }
});
