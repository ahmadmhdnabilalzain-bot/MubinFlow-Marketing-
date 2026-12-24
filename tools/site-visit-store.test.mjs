// The study store against stand-ins: only our own volume and machines,
// the token, files in by parts and checked, and out again.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { keeper } from './lib/visit/agent/keeper.mjs';
import { list, place } from './lib/visit/agent/shelf.mjs';
import { fetchKept, listKept, sum, upload } from './lib/visit/kept.mjs';
import { rentKeeper, volume, VOLUME } from './lib/visit/store.mjs';
import { keep, store } from './lib/visit/keep-cli.mjs';
import { storage } from './lib/visit/money.mjs';
import { readSpend } from './lib/spend.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'kept-'));
process.env.SITE_VISIT_HOME = path.join(tmp, 'home');
process.env.MF_SPEND_ROOT = path.join(tmp, 'spend');
const OTHERS = [{ id: '1', name: 'mubinflow-gpu-studio' },
  { id: '2', name: 'jewelry-agent' }];

function cloud({ volumes = [...OTHERS], pods = [] } = {}) {
  const log = [];
  const gql = async (q, v) => {
    if (q.includes('networkVolumes')) {
      return { myself: { networkVolumes: volumes } };
    }
    if (q.includes('myself')) {
      return { myself: { clientBalance: 9, pods } };
    }
    log.push([q.match(/(create\w+|deployCpuPod|podTerminate)/)[1], v.i]);
    if (q.includes('createNetworkVolume')) {
      volumes.push({ id: 'new', ...v.i });
    }
    return { deployCpuPod: { id: 'k', costPerHr: 0.06 } };
  };
  return { gql, log };
}

test('our volume is made once and no other is touched', async () => {
  const c = cloud();
  const yes = { SITE_STORE_CREATE: '1' };
  assert.equal((await volume(c.gql, yes)).name, VOLUME);
  await volume(c.gql, yes);
  assert.deepEqual(c.log.map((l) => l[0]), ['createNetworkVolume']);
  assert.equal(c.log[0][1].size, 140);
});

test('the store machine: CPU, our volume, idle end, own name', async () => {
  const pods = [{ id: 'old', name: 'mf-site-study-keep-a' },
    { id: 'x', name: 'mf-site-study-keep-b' }, { id: 'y', name: 'gpu' }];
  const c = cloud({ pods, volumes: [...OTHERS,
    { id: 'new', name: VOLUME, size: 40 }] });
  const r = await rentKeeper({ lane: 'a', token: 't', gql: c.gql,
    cap: () => {}, replaceId: 'old' });
  assert.equal(r.id, 'k');
  assert.deepEqual(c.log[0], ['podTerminate', { podId: 'old' }]);
  const i = c.log.at(-1)[1];
  assert.equal(i.networkVolumeId, 'new');
  assert.equal(i.volumeMountPath, '/workspace');
  assert.ok(i.terminateAfter);
  assert.match(i.dockerArgs, /keeper\.mjs/);
  assert.ok(!('gpuTypeId' in i));
});

test('a store that never answers is ended', async () => {
  const ended = [];
  let now = 0;
  await assert.rejects(store('z', { health: async () => ({ waiting: 1 }), 
    rentKeeper: async () => ({ id: 'p' }), sleep: async () => {},
    clock: () => (now += 60_000),
    terminate: async (id) => ended.push(id) }), /not ready/);
  assert.deepEqual(ended, ['p']);
});

async function serving(fn) {
  const root = fs.mkdtempSync(path.join(tmp, 'vol-'));
  const s = keeper({ token: 'k', root, life: { begin() {}, end() {} } });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${s.address().port}`;
  const via = (url, init) => fetch(url.replace(/^https:\/\/[^/]+/, base),
    init);
  try { await fn(via, root, base); } finally { s.close(); }
}

test('a file goes in by parts, is checked, listed and fetched', () =>
  serving(async (via, root, base) => {
    const file = path.join(tmp, 'rec.mp4');
    fs.writeFileSync(file, Buffer.from('0123456789'.repeat(100)));
    const s = { id: 'x', token: 'k' };
    const got = await upload(s, 'site-a', file, 'l', via, 64);
    assert.equal(got.sha256, await sum(file));
    assert.deepEqual(await listKept(s, 'site-a', via), [{ site: 'site-a',
      name: 'rec.mp4', bytes: 1000, sha256: got.sha256,
      at: (await listKept(s, 'site-a', via))[0].at }]);
    assert.equal(list(root).length, 1);
    const out = fs.mkdtempSync(path.join(tmp, 'out-'));
    const back = await fetchKept(s, 'site-a/rec.mp4', out, via);
    assert.equal(await sum(back), got.sha256);
    fs.appendFileSync(path.join(root, 'site-a/rec.mp4'), 'x');
    await assert.rejects(fetchKept(s, 'site-a/rec.mp4', out, via),
      /different/);
    for (const url of ['/', '/list', '/file/site-a/rec.mp4']) {
      assert.equal((await fetch(base + url)).status, 403);
    }
  }));

test('only plain names inside the store', () => {
  for (const [site, name] of [['..', 'a'], ['a', '..'], ['a', '.x'],
    ['A', 'x'], ['a', 'x.sha256'], ['a/b', 'x']]) {
    assert.throws(() => place('/w', site, name), `${site} ${name}`);
  }
});

test('keep reads one file back', async () => {
  const read = [];
  const two = ['big', 'small'].map((n) => {
    const f = path.join(tmp, n);
    fs.writeFileSync(f, n);
    return f;
  });
  const r = await keep({}, 's', two, 'lane', {
    upload: async (_s, _site, f) => ({ name: path.basename(f),
      bytes: fs.statSync(f).size }),
    fetchKept: async (_s, which) => read.push(which) });
  assert.equal(read.length, 1);
  assert.equal(r.readBack, 's/big');
});

test('the volume is charged once a day, and again only when grown', () => {
  const now = Date.parse('2031-01-05T10:00:00Z');
  storage(40, now);
  assert.equal(storage(40, now + 1000), null);
  storage(80, now + 2000);
  assert.equal(storage(80, now + 3000), null);
  const rows = readSpend().filter((l) => l.callId.includes('2031-01-05'));
  assert.deepEqual(rows.map((l) => l.units.gb), [80]);
});
