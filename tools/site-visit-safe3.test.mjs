// The third review's faults: the own end comes before the watchdog, a
// failed copy is tried again, a vanished part harms nothing, every end of
// a machine is charged, a slow listing rents no second one, and a take
// being recorded stays listed.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { COPY_MS, lifetime, MAX_MS, VISIT_MS }
  from './lib/visit/agent/serve.mjs';
import { copier } from './lib/visit/agent/copier.mjs';
import { list, room } from './lib/visit/agent/shelf.mjs';
import { loadState, saveState } from './lib/visit/client.mjs';
import { CARDS, graphql, rent } from './lib/visit/rent.mjs';
import { store } from './lib/visit/keep-cli.mjs';
import { settleGone } from './lib/visit/settle.mjs';
import { main, start } from './site-visit.mjs';
import { run, standIn } from './lib/visit/standin.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'safe3-'));
Object.assign(process.env, { SITE_VISIT_HOME: tmp,
  MF_JOBS_ROOT: path.join(tmp, 'jobs'), MF_SPEND_ROOT:
  path.join(tmp, 'spend') });
const quick = async () => {};
const source = (f) => fs.readFileSync(`tools/lib/visit/agent/${f}`, 'utf8');

test('the own end comes 15 minutes before the watchdog', () => {
  assert.ok(MAX_MS - VISIT_MS >= 15 * 60_000);
  let now = 10 * 60_000; // the server is up after a long boot
  const why = [];
  const life = lifetime({ clock: () => now, born: 0, maxMs: VISIT_MS,
    idleMs: MAX_MS, terminate: (w) => why.push(w) });
  now = VISIT_MS - 1;
  life.tick();
  assert.equal(why.length, 0);
  now = VISIT_MS;
  life.tick();
  assert.equal(why.length, 1);
  const boot = source('boot.sh');
  assert.ok(boot.indexOf('VISIT_BOOT_AT=') < boot.indexOf('sleep 14400'));
  assert.match(boot, /export VISIT_BOOT_AT/);
  assert.equal(MAX_MS, 14400_000);
  assert.match(source('main.mjs'), /VISIT_BOOT_AT[\s\S]*maxMs: VISIT_MS/);
});

test('status says how long the machine has left', async () => {
  const m = standIn();
  m.endsAt = 90 * 60_000;
  assert.equal((await run(m, 'status')).endsInMin, 90);
});

test('a failed copy is tried again, and waits in sight', async () => {
  let fail = true;
  const unfetched = new Set(['rec-a.mp4']);
  const c = copier({ dir: tmp, lane: 'a', unfetched, ping: quick,
    retryMs: 20, upload: async () => {
      if (fail) throw new Error('the store said 502');
    } });
  c.use({});
  c.add('rec-a.mp4');
  await c.wait(1000);
  assert.deepEqual(c.waiting(), ['rec-a.mp4']);
  assert.match(c.error(), /502/);
  fail = false;
  await new Promise((r) => setTimeout(r, 80));
  assert.deepEqual(c.waiting(), []);
  assert.equal(c.error(), null);
  assert.equal(unfetched.size, 0);
  const m = standIn();
  m.copy = { stored: () => [], busy: () => false, error: () => null,
    waiting: () => ['x.mp4'] };
  assert.deepEqual((await run(m, 'status')).copyWaiting, ['x.mp4']);
});

test('a part vanishing while space is counted harms nothing', () => {
  const root = path.join(tmp, 'vol');
  fs.mkdirSync(path.join(root, 'site'), { recursive: true });
  // listed by the folder, gone when looked at
  fs.symlinkSync(path.join(tmp, 'gone'),
    path.join(root, 'site', 'f.mp4.part-abcdef01'));
  assert.ok(room(root, { gb: 1 }) > 0);
  assert.deepEqual(list(root, undefined, true), []);
});

function cloud({ lists, refusal = 'fetch failed' }) {
  const asked = [];
  let looked = 0;
  const gql = async (q, v) => {
    if (q.includes('gpuTypes')) {
      return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
    }
    if (q.includes('myself')) {
      looked += 1;
      return { myself: { clientBalance: 50, pods: lists(looked) } };
    }
    asked.push(v.i.gpuTypeId);
    if (asked.length === 1) throw new Error(refusal);
    return { podFindAndDeployOnDemand: { id: 'two', costPerHr: 1 } };
  };
  return { gql, asked, looked: () => looked };
}
const mine = { id: 'one', name: 'mf-site-visit-a', costPerHr: 1 };

test('a lost answer is looked for a minute before renting', async () => {
  let waited = 0;
  const wait = async (ms) => { waited += ms; };
  const late = cloud({ lists: (n) => (n >= 5 ? [mine] : []) });
  const got = await rent({ lane: 'a', token: 't', gql: late.gql,
    cap: () => {}, wait });
  assert.equal(got.id, 'one');
  assert.equal(late.asked.length, 1);
  waited = 0;
  const never = cloud({ lists: () => [] });
  await rent({ lane: 'a', token: 't', gql: never.gql, cap: () => {}, wait });
  assert.ok(waited >= 60_000);
  waited = 0;
  const no = cloud({ lists: () => [], refusal:
    'RunPod: There are no longer any instances available' });
  await rent({ lane: 'a', token: 't', gql: no.gql, cap: () => {}, wait });
  assert.equal(waited, 0);
});

const pod = (id) => ({ id, card: 'RTX', usdPerHour: 1, at: 0 });

test('a failed start and a replaced machine are charged', async () => {
  const charged = [];
  const d = { rent: async () => pod('new'), sleep: quick, clock: () => 0,
    health: async () => ({ failed: 'x' }), terminate: quick,
    charge: async (s) => charged.push(s.id) };
  saveState('r', pod('old'));
  await assert.rejects(start('r', { replace: true }, d), /boot failed/);
  assert.deepEqual(charged, ['old', 'new']);
});

test('replaced and not-ready store machines are charged', async () => {
  const charged = [];
  let now = 0;
  const d = { rentKeeper: async () => pod('k2'), terminate: quick,
    health: async () => ({}), sleep: async (ms) => { now += ms; },
    clock: () => now, charge: async (s) => charged.push(s.id) };
  saveState('s.store', pod('k1'));
  await assert.rejects(store('s', d), /not ready/);
  assert.deepEqual(charged, ['k1', 'k2']);
});

test('machines that ended themselves are charged from the bill', async () => {
  fs.rmSync(tmp, { recursive: true, force: true });
  saveState('gone.store', pod('g'));
  saveState('here', pod('h'));
  saveState('young', { ...pod('y'), at: 3600_000 });
  const charged = [];
  const d = { pods: async () => ({ pods: [{ id: 'h' }] }),
    charge: async (s) => charged.push(s.id), clock: () => 3600_000 };
  await settleGone(d);
  assert.deepEqual(charged, ['g']);
  assert.throws(() => loadState('gone.store'), /no machine/);
  assert.equal(loadState('here').id, 'h');
  assert.equal(loadState('young').id, 'y');
});

test('a take being recorded is never counted as fetched', async () => {
  const m = standIn();
  m.unfetched = new Set();
  m.hash = async () => 'right';
  const { recording } = await run(m, 'record', { on: 'on' });
  await run(m, 'taken', { name: recording, sha256: 'right' });
  assert.deepEqual([...m.unfetched], [recording]);
});

test('a second stop is the same stop', async () => {
  const m = standIn();
  const added = [];
  m.copy = { add: (n) => added.push(n) };
  await run(m, 'record', { on: 'on' });
  const [a, b] = [m.rec.stop(), m.rec.stop()];
  assert.equal(a, b);
  await Promise.all([a, b]);
  assert.equal(added.length, 1);
});

test('a retried copy never keeps an idle machine alive', async () => {
  let now = 0;
  let calls = 0;
  const c = copier({ dir: tmp, lane: 'a', unfetched: new Set(), ping: quick,
    retryMs: 10, clock: () => now, upload: () => {
      calls += 1;
      return calls === 1 ? Promise.reject(new Error('gone'))
        : new Promise(() => {}); // the retry hangs on a store that is gone
    } });
  c.use({});
  c.add('rec-b.mp4');
  await new Promise((r) => setTimeout(r, 60));
  assert.equal(c.busy(), true);
  assert.equal(c.holds(), false);
  assert.match(source('main.mjs'), /recording:[^\n]*m\.copy\.holds\(\)/);
});

test('a first copy holds the machine, but not for ever', () => {
  let now = 0;
  const c = copier({ dir: tmp, lane: 'a', unfetched: new Set(), ping: quick,
    clock: () => now, upload: () => new Promise(() => {}) });
  c.use({});
  c.add('rec-c.mp4');
  assert.equal(c.holds(), true);
  now = COPY_MS;
  assert.equal(c.holds(), false);
});

test('a state another lane has just rewritten is not dropped', async () => {
  saveState('swap', pod('old'));
  await settleGone({ pods: async () => ({ pods: [] }), clock: () => 3600_000,
    charge: async () => saveState('swap', { ...pod('new'), at: 3600_000 }) });
  assert.equal(loadState('swap').id, 'new');
});

test('the real RunPod is closed to a test', async () => {
  await assert.rejects(graphql('{ myself { id } }'), /from a test/);
});

test('start, keep and kept each settle the gone machines first', async () => {
  for (const cmd of ['start', 'keep', 'kept']) {
    const did = [];
    const note = (n) => async () => { did.push(n); return {}; };
    await main([cmd, '--lane', 'wire'], { settle: note('own'),
      settleGone: note('gone'), start: note('start'),
      keepCommand: note('keep') });
    assert.ok(did.indexOf('gone') >= 0, cmd);
    assert.ok(did.indexOf('gone') < did.length - 1, cmd);
  }
});
