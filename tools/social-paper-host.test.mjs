// The row a social make files for a brief it cannot read is raised by the
// host as one alarm, however often the clock comes by, and the order goes
// on once the brief reads again.
import './lib/ts-load.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { heldMake } from './lib/social-held.mjs';

const { marketingMemoryStore } = await import(
  '../packages/marketing/src/marketing/index.ts');
const { rig, stub, piece } = await import(
  '../packages/worker-service/tests/social-order-kit.ts');

test('the host raises one alarm for the unreadable brief', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'sh-'));
  let broken = true;
  let made = 0;
  const s = stub({}, { count: 1 });
  s.ports.makeSet = () => heldMake(dir, 'J-1', async () => {
    if (broken) return { ok: false, message: 'unreadable: the client brief '
      + 'of order o1 cannot be read (cut)' };
    made += 1;
    return { ok: true, pieces: [piece('p1')] };
  });
  s.ports.release = async () => {};
  const r = rig(s);
  const store = marketingMemoryStore();
  r.e.host.ports.store = Object.assign(Object.create(store), {
    acquireRunLease: async () => ({ ok: true }),
    renewRunLease: async () => ({ ok: true }),
    releaseRunLease: async () => ({ ok: true }) });
  const alarms = async () => {
    const l = await store.list('demo-bakery', 'alarm', () => true);
    return l.records.map((x) => x.record);
  };
  const states = [];
  for (let n = 0; n < 5; n += 1) {
    states.push((await r.tick())[0]?.state);
    r.hours(20);
  }
  const got = await alarms();
  assert.equal(got.length, 1, JSON.stringify([states, got]));
  assert.equal(got[0].owner, 'account-manager');
  assert.match(got[0].figures ?? '', /client brief of order o1/);
  broken = false;
  for (let n = 0; n < 4; n += 1) { r.hours(20); await r.tick(); }
  assert.equal(made, 1);
  assert.equal((await alarms()).length, 1);
});
