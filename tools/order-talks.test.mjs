// Two writers of an order's talks: each lays only its own, and a talk both
// changed is tried three times, then held with the refused words.
import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { retried, talksOn } from './lib/order-talks.mjs';

const talk = (id, ...texts) => ({ id, state: 'open',
  turns: texts.map((text) => ({ by: 'a', kind: 'ask', text })) });
const onDisk = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
function order(talks) {
  const file = path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'ot-')),
    'order.json');
  fs.writeFileSync(file, `${JSON.stringify({ jobNumber: 'j', talks })}\n`);
  return file;
}
const said = (t, text) => t.turns.push({ by: 'a', kind: 'say', text });
const lib = (name) => JSON.stringify(
  new URL(`./lib/${name}`, import.meta.url).href);

/** A process that says `n` turns on talk `who` of the order. */
const SPEAKER = `const { talksOn } = await import(${lib('order-talks.mjs')});
const [file, who, n, die] = process.argv.slice(1);
const nap = new Int32Array(new SharedArrayBuffer(4));
for (let i = 0; i < Number(n); i += 1) {
  const kept = talksOn(file);
  Atomics.wait(nap, 0, 0, 2);
  kept.talks.find((t) => t.id === who).turns.push({ text: who + i });
  if (die) process.kill(process.pid, 'SIGKILL');
  kept.save();
}`;
const args = (...a) => ['--import', 'tsx', '--input-type=module', '-e',
  SPEAKER, ...a.map(String)];

test('two processes on one order lose no turn', async () => {
  const file = order([talk('x'), talk('y')]);
  const run = (who) => new Promise((done) => spawn(process.execPath,
    args(file, who, 25), { stdio: 'inherit' }).on('exit', done));
  assert.deepEqual(await Promise.all([run('x'), run('y')]), [0, 0]);
  assert.deepEqual(onDisk(file).talks.map((t) => t.turns.length), [25, 25]);
});

test('killed between the read and the write: the next one gets in', () => {
  const file = order([talk('x')]);
  const before = fs.readFileSync(file, 'utf8');
  const dead = spawnSync(process.execPath, args(file, 'x', 1, 'die'));
  assert.equal(dead.signal, 'SIGKILL');
  assert.equal(fs.readFileSync(file, 'utf8'), before);
  assert.equal(spawnSync(process.execPath, args(file, 'x', 1)).status, 0);
  assert.equal(onDisk(file).talks[0].turns.length, 1);
});

test('a talk moved once is read again and both turns stay', async () => {
  const file = order([talk('x')]);
  let tries = 0;
  await retried({ file, job: 'j' }, async () => {
    const mine = talksOn(file);
    tries += 1;
    if (tries === 1) {
      const other = talksOn(file);
      said(other.talks[0], 'theirs');
      other.save();
    }
    said(mine.talks[0], 'mine');
    mine.save();
  });
  assert.equal(tries, 2);
  assert.deepEqual(onDisk(file).talks[0].turns.map((t) => t.text),
    ['theirs', 'mine']);
});

test('moved every time: one row keeps the refused words', async () => {
  const file = order([talk('x')]);
  let tries = 0;
  await assert.rejects(retried({ file, job: 'j' }, async () => {
    const mine = talksOn(file);
    const other = talksOn(file);
    tries += 1;
    said(other.talks[0], `theirs ${tries}`);
    other.save();
    said(mine.talks[0], `mine ${tries}`);
    mine.save();
  }), { name: 'TalkHeld' });
  assert.equal(tries, 3);
  const rows = onDisk(file).approvals.filter((r) => r.kind === 'held');
  assert.equal(rows.length, 1);
  assert.match(rows[0].why, /mine 3/);
  assert.equal(onDisk(file).talks[0].turns.length, 3);
});
