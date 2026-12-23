// A verdict that was given stands. A round in which every take was judged
// no is set aside, and a rerun takes the shot anew, told what was refused.
// A take paid for that was never judged is judged from file.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const { shootJudged, takeFiles, turnTake } = await import(
  './lib/people-shoot.mjs');

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'takes-'));
const all = (dir) => fs.readdirSync(dir, { recursive: true }).map(String);

function rig(dir) {
  const bought = [], judged = [], told = [];
  let n = 0, believed = false;
  const make = async (past) => { if (past?.length) told.push(past);
    const name = `take-${n += 1}`; bought.push(name);
    return { bytes: Buffer.from(name), costUsd: 1, prompt: name }; };
  const run = () => shootJudged({ first: make, change: () => make(),
    fresh: () => make(), faceless: () => make(),
    files: takeFiles(dir, 'shot'),
    judge: async (bytes) => { judged.push(String(bytes));
      return { believed, change: `waxy ${bytes}` }; } });
  return { bought, judged, told, run, believe: () => { believed = true; } };
}

test('a refused round is set aside and the shot is taken anew', async () => {
  const dir = tmp();
  const r = rig(dir);
  await assert.rejects(r.run(), /no take reads/);
  const first = [...r.bought];
  await assert.rejects(r.run(), /no take reads/);
  assert.equal(r.bought.length, first.length * 2, 'new takes are made');
  assert.equal(new Set(r.judged).size, r.judged.length,
    'no refused picture is judged twice');
  assert.match(JSON.stringify(r.told[0]), /waxy take-1/);
  r.believe();
  assert.equal((await r.run()).bytes.toString(), `take-${first.length * 2
    + 1}`);
  // nothing is deleted: each refused round keeps its folder
  for (const k of ['refused-1', 'refused-2']) {
    assert.ok(all(dir).some((f) => f.includes(k) && f.endsWith('.png')), k);
  }
});

test('a paid take never judged is judged from file, not bought', async () => {
  const dir = tmp();
  const files = takeFiles(dir, 'shot');
  let bought = 0;
  const make = async () => { bought += 1;
    return { bytes: Buffer.from('paid'), costUsd: 1 }; };
  await assert.rejects(turnTake({ turn: 'first', files, make,
    judge: async () => { throw new Error('the line dropped'); } }),
  /dropped/);
  const got = await turnTake({ turn: 'first', files, make,
    judge: async (b) => ({ believed: String(b) === 'paid' }) });
  assert.equal(bought, 1);
  assert.equal(got.verdict.believed, true);
  assert.equal(got.paid, 0);
});

test('a picture of someone young is never kept, set aside or not',
  async () => {
    const dir = tmp();
    const files = takeFiles(dir, 'shot');
    await turnTake({ turn: 'first', files, make: async () => ({
      bytes: Buffer.from('x'), costUsd: 1 }),
    judge: async () => ({ believed: false, underage: true }) });
    files.drop();
    assert.ok(!all(dir).some((f) => f.endsWith('.png')));
  });
