// A machine costs by the hour: its rental is written down before it is
// asked, the provider's list is read before any new one, and a machine of
// ours whose step is over is given back. Stand-in provider only.
import './lib/gate-testkit.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import { CARDS, PREFIX, rent } from './lib/visit/rent.mjs';
import { KEEPER, rentKeeper } from './lib/visit/store.mjs';
import { backIn, giveBack, record } from './lib/visit/rental.mjs';
import { saveState } from './lib/visit/client.mjs';
import { tempDir } from './lib/cards-test-kit.mjs';

const PREFIXES = [PREFIX, KEEPER];
const fresh = () => {
  const dir = tempDir('rental-');
  process.env.SITE_VISIT_HOME = path.join(dir, 'home');
  process.env.MF_JOBS_ROOT = path.join(dir, 'jobs');
  return dir;
};
const rows = () => {
  const file = path.join(process.env.MF_JOBS_ROOT, 'internal',
    'INT-site-visit', 'held.json');
  return fs.existsSync(file)
    ? JSON.parse(fs.readFileSync(file, 'utf8')) : [];
};

/** A stand-in provider; `lost` rents but never answers. */
function cloud(o = {}) {
  const c = { pods: o.pods ?? [], rented: 0, ended: [], asked: 0, ...o };
  c.gql = async (q, v) => {
    if (q.includes('networkVolumes')) {
      return { myself: { networkVolumes: [{ id: 'v', size: 1,
        name: 'mf-site-study', dataCenterId: 'd' }] } };
    }
    if (q.includes('myself')) {
      c.asked += 1;
      if (c.blind) throw new Error('list down');
      return { myself: { clientBalance: 20, pods: [...c.pods] } };
    }
    if (q.includes('gpuTypes')) {
      return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
    }
    if (q.includes('Terminate')) {
      c.ended.push(v.i.podId);
      if (c.stuck) throw new Error('not ended');
      c.pods = c.pods.filter((p) => p.id !== v.i.podId);
      return {};
    }
    c.before?.(v.i);
    c.rented += 1;
    const pod = { id: `m${c.rented}`, name: v.i.name, costPerHr: 1 };
    c.pods.push(pod);
    if (c.lost) process.nextTick(() => {});
    if (c.lost) throw new Error('socket hang up');
    return { podFindAndDeployOnDemand: { ...pod, vcpuCount: 16 },
      deployCpuPod: pod };
  };
  return c;
}
const ask = (c, over) => rent({ lane: 'a', token: 'tk', gql: c.gql,
  cap: () => {}, wait: async () => {}, ...over });

test('the rental is written down before it is asked', async () => {
  fresh();
  let seen;
  const c = cloud({ before: () => { seen = record('mf-site-visit-a'); } });
  await ask(c);
  assert.equal(seen.token, 'tk');
});

test('a machine already there under the name is used again', async () => {
  fresh();
  const c = cloud();
  const first = await ask(c);
  // the run died before it saved anything of its own
  const again = await ask(c, { token: 'other' });
  assert.equal(c.rented, 1);
  assert.equal(again.id, first.id);
  assert.equal(again.token, 'tk');
});

test('the same for the store machine', async () => {
  fresh();
  const c = cloud();
  const keeper = (token) => rentKeeper({ lane: 'a', token, gql: c.gql,
    cap: () => {}, wait: async () => {} });
  await keeper('tk');
  assert.equal((await keeper('other')).token, 'tk');
  assert.equal(c.rented, 1);
});

test('no list: no rental, one row, and not before the clock', async () => {
  fresh();
  const c = cloud({ blind: true });
  await assert.rejects(ask(c), /cannot be read/);
  await assert.rejects(ask(c), /later/);
  assert.equal(c.asked, 1);
  assert.equal(c.rented, 0);
  assert.equal(rows().length, 1);
  c.blind = false;
  const rec = record('mf-site-visit-a');
  fs.writeFileSync(path.join(process.env.SITE_VISIT_HOME, 'rentals',
    'mf-site-visit-a.json'), JSON.stringify({ ...rec, triedAt: 0 }));
  await ask(c);
  assert.equal(c.rented, 1);
  assert.equal(rows().length, 0);
});

test('a machine whose step is over or gone is given back, once, and '
  + 'no other', async () => {
  fresh();
  const c = cloud();
  await ask(c);
  await rent({ lane: 'b', token: 'tk', gql: c.gql, cap: () => {},
    now: 0 });
  await rent({ lane: 'live', token: 'tk', gql: c.gql, cap: () => {},
    now: 0 });
  saveState('live', { id: 'm3' });
  c.pods.push({ id: 'x', name: 'gpu-studio' },
    { id: 'y', name: 'mf-site-visit-unknown' });
  // lane a was just asked, lane b long ago with no state: it is gone
  await giveBack(c.gql, PREFIXES);
  await giveBack(c.gql, PREFIXES);
  assert.deepEqual(c.ended, ['m2']);
  assert.equal(record('mf-site-visit-b'), null);
});

test('a give-back that fails is one row, tried at the next', async () => {
  fresh();
  const c = cloud();
  const got = await ask(c);
  c.stuck = true;
  const stop = () => backIn('mf-site-visit-a', () => c.gql(
    'podTerminate', { i: { podId: got.id } }));
  await assert.rejects(stop(), /not ended/);
  await giveBack(c.gql, PREFIXES);
  assert.equal(rows().length, 1);
  c.stuck = false;
  await giveBack(c.gql, PREFIXES);
  assert.deepEqual(c.pods, []);
  assert.equal(rows().length, 0);
});

test('two runs at once on one lane rent one machine', async () => {
  fresh();
  const c = cloud();
  const slow = async (q, v) => {
    await new Promise((r) => setTimeout(r, 20));
    return c.gql(q, v);
  };
  const got = await Promise.all([ask(c, { gql: slow }),
    ask(c, { gql: slow, token: 'other' })]);
  assert.equal(c.rented, 1);
  assert.equal(got[0].id, got[1].id);
});

test('a cut rental record is set aside with one row', async () => {
  fresh();
  const c = cloud();
  await ask(c);
  const folder = path.join(process.env.SITE_VISIT_HOME, 'rentals');
  fs.writeFileSync(path.join(folder, 'mf-site-visit-a.json'), '{"tok');
  await giveBack(c.gql, PREFIXES);
  await giveBack(c.gql, PREFIXES);
  assert.equal(fs.readdirSync(folder).filter((f) => f.includes(
    '.unreadable-')).length, 1);
  assert.equal(rows().length, 1);
  assert.match(rows()[0].why, /mf-site-visit-a/);
  assert.deepEqual(c.ended, []);
  // the list says the name is taken: none more is rented beside it
  await assert.rejects(ask(c), /already running/);
  assert.equal(c.rented, 1);
});

test('a machine of ours with no rental here is told once, never ended',
  async () => {
    fresh();
    const c = cloud({ pods: [{ id: 'y', name: 'mf-site-visit-stray' },
      { id: 'k', name: 'mf-site-study-keep-stray' },
      { id: 'x', name: 'gpu-studio' }] });
    await giveBack(c.gql, PREFIXES);
    const first = rows().map((r) => r.why);
    await giveBack(c.gql, PREFIXES);
    assert.deepEqual(rows().map((r) => r.why), first);
    assert.equal(first.length, 2);
    assert.match(first[0], /mf-site-visit-stray.*since 20\d\d-/i);
    assert.deepEqual(c.ended, []);
    c.pods = [];
    await giveBack(c.gql, PREFIXES);
    assert.equal(rows().length, 0);
  });

const runner = (world, token, how) => new Promise((done) => {
  const p = spawn(process.execPath, ['--import', 'tsx',
    'tools/fixtures/rent-runner.mjs', world, token, how ?? ''],
  { cwd: path.resolve(import.meta.dirname, '..'), env: { ...process.env } });
  let out = '';
  p.stdout.on('data', (d) => (out += d));
  p.on('close', (code, signal) => done({ out: out.trim(), code, signal }));
});

test('two real processes rent one machine, after one killed in the lock',
  async () => {
    const dir = fresh();
    const world = path.join(dir, 'pods.json');
    fs.writeFileSync(world, '[]');
    assert.equal((await runner(world, 't0', 'die')).signal, 'SIGKILL');
    const got = await Promise.all([runner(world, 't1'), runner(world, 't2')]);
    assert.deepEqual(got.map((g) => g.out), ['m1', 'm1']);
    assert.equal(JSON.parse(fs.readFileSync(world, 'utf8')).length, 1);
  });
