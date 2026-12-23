// The machine's door and lifetime, renting and ending it, the client and
// the command line: the token, the time-outs, the card order, the
// credit floor, and that no other machine is ever touched.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { agent, allowed, IDLE_MS, lifetime, MAX_MS } from
  './lib/visit/agent/serve.mjs';
import { CARDS, deployInput, rent } from './lib/visit/rent.mjs';
import { call, fetchFile, loadState, outDir, saveState } from
  './lib/visit/client.mjs';
import { needsProxy, parse, start } from './site-visit.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'visit-'));
process.env.SITE_VISIT_HOME = tmp;

test('the machine ends after 20 idle minutes or 4 hours', () => {
  assert.equal(IDLE_MS, 20 * 60_000);
  assert.equal(MAX_MS, 4 * 3600_000);
  let now = 0;
  const ends = [];
  const life = lifetime({ clock: () => now, terminate: (w) => ends.push(w) });
  now = IDLE_MS - 1;
  assert.equal(life.tick(), '');
  life.begin();
  now += IDLE_MS;
  assert.equal(life.tick(), '', 'a command in hand is not idleness');
  life.end();
  now += IDLE_MS;
  assert.match(life.tick(), /20 minutes/);
  life.tick();
  assert.equal(ends.length, 1);
  now = MAX_MS;
  const old = lifetime({ clock: () => now, terminate: () => {} });
  old.begin();
  now = 2 * MAX_MS;
  assert.match(old.tick(), /4 hours/, 'even while busy');
});

async function serving(fn) {
  const dir = fs.mkdtempSync(path.join(tmp, 'srv-'));
  fs.writeFileSync(path.join(dir, 'a.mp4'), 'abcdefgh');
  const life = { begin() {}, end() {} };
  const s = agent({ token: 'secret', life, dir,
    run: async (cmd) => { if (cmd === 'bad') throw new Error('no');
      return { cmd }; } });
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${s.address().port}`;
  const viaProxy = (url, init) => fetch(url.replace(/^https:\/\/[^/]+/,
    base), init);
  try { await fn(base, viaProxy); } finally { s.close(); }
}

test('every request needs the token of this run', () => serving(
  async (base, via) => {
    for (const headers of [{}, { 'x-token': 'guess' }]) {
      for (const url of ['/', '/file/a.mp4']) {
        assert.equal((await fetch(base + url, { headers })).status, 403);
      }
    }
    assert.equal(allowed('', ''), false);
    const s = { id: 'x', token: 'secret' };
    assert.deepEqual(await call(s, 'fps', {}, via), { cmd: 'fps' });
    await assert.rejects(call(s, 'bad', {}, via), /^Error: no$/);
    await assert.rejects(call({ ...s, token: 'no' }, 'fps', {}, via), /403/);
    const out = fs.mkdtempSync(path.join(tmp, 'out-'));
    const got = await fetchFile(s, '../../a.mp4', out, via);
    assert.equal(fs.readFileSync(got, 'utf8'), 'abcdefgh');
    const part = await fetch(`${base}/file/a.mp4`, { headers: {
      'x-token': 'secret', range: 'bytes=5-' } });
    assert.equal(await part.text(), 'fgh');
    assert.equal((await fetch(`${base}/file/none`, { headers: {
      'x-token': 'secret' } })).status, 404);
  }));

/** A stand-in RunPod: notes the mutations, gives the cards of `free`. */
function cloud({ balance = 20, free = CARDS, pods = [] } = {}) {
  const log = [];
  const gql = async (q, v) => {
    if (q.includes('myself')) {
      return { myself: { clientBalance: balance, pods } };
    }
    if (q.includes('gpuTypes')) {
      return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
    }
    log.push([q.includes('Terminate') ? 'end' : 'rent', v.i]);
    if (q.includes('Terminate')) return {};
    if (!free.includes(v.i.gpuTypeId)) {
      throw new Error('RunPod: There are no longer any instances available');
    }
    return { podFindAndDeployOnDemand: { id: 'new', costPerHr: 0.9,
      vcpuCount: 16 } };
  };
  return { gql, log };
}

test('renting: the card order, our own forgotten machine only', async () => {
  const pods = [{ id: 'old', name: 'mf-site-visit-a' },
    { id: 'b', name: 'mf-site-visit-b' }, { id: 'o', name: 'gpu-studio' }];
  const c = cloud({ pods, free: CARDS.slice(2) });
  const r = await rent({ lane: 'a', token: 't', gql: c.gql, cap: () => {},
    replace: true, may: async () => true });
  assert.equal(r.card, CARDS[2]);
  assert.deepEqual(c.log.filter((l) => l[0] === 'end').map((l) => l[1]),
    [{ podId: 'old' }]);
  assert.deepEqual(c.log.filter((l) => l[0] === 'rent')
    .map((l) => l[1].gpuTypeId), CARDS.slice(0, 3));
  assert.match(CARDS[0], /4090/);
  await assert.rejects(rent({ lane: '../x', token: 't', gql: c.gql,
    cap: () => {} }), /lane/);
});

test('the credit kept back for the store is never rented out', async () => {
  const c = cloud({ balance: 2.4 });
  await assert.rejects(rent({ lane: 'a', token: 't', gql: c.gql,
    cap: () => {} }), /credit covers 0\.4 h/);
  assert.equal(c.log.length, 0);
});

test('what is asked of RunPod: secure, 12 cores, a hard end', () => {
  const i = deployInput({ card: CARDS[0], name: 'n', token: 'tk', now: 0 });
  assert.equal(i.cloudType, 'SECURE');
  assert.equal(i.minVcpuCount, 12);
  assert.ok(Date.parse(i.terminateAfter) <= 4.25 * 3600_000);
  const env = Object.fromEntries(i.env.map((e) => [e.key, e.value]));
  assert.equal(env.NVIDIA_DRIVER_CAPABILITIES, 'all');
  assert.equal(env.VISIT_TOKEN, 'tk');
  const list = execFileSync('tar', ['tz'], {
    input: Buffer.from(env.VISIT_BOOT, 'base64') }).toString();
  for (const f of ['boot.sh', 'main.mjs', 'serve.mjs', 'xorg.conf']) {
    assert.match(list, new RegExp(f));
  }
});

test('the boot ends the machine itself if anything fails', () => {
  const sh = fs.readFileSync('tools/lib/visit/agent/boot.sh', 'utf8');
  execFileSync('bash', ['-n', 'tools/lib/visit/agent/boot.sh']);
  assert.match(sh, /trap '.*end_machine' EXIT/);
  assert.match(sh, /sleep 14400; end_machine/);
});

test('address and token stay in the home, captures out of git', () => {
  saveState('a', { id: 'x', token: 'secret' });
  assert.equal(loadState('a').token, 'secret');
  assert.equal(fs.statSync(path.join(tmp, 'a.json')).mode & 0o77, 0);
  assert.throws(() => loadState('none'), /start/);
  assert.throws(() => outDir('a', '.'), /out of the repository/);
  assert.throws(() => outDir('a', 'tools/x'), /out of the repository/);
  assert.equal(outDir('a'), path.join(tmp, 'a'));
});

test('start waits until the machine draws, or ends it', async () => {
  const base = { rent: async () => ({ id: 'p', card: 'c', at: 0 }),
    sleep: async () => {}, clock: (() => { let n = 0;
      return () => (n += 60_000); })(), ended: [],
  terminate: async function end(id) { base.ended.push(id); } };
  const ok = await start('a', {}, { ...base,
    health: async () => ({ ready: true }) });
  assert.equal(ok.card, 'c');
  await assert.rejects(start('a', {}, { ...base,
    health: async () => ({ failed: 'Xorg died' }) }), /Xorg died/);
  await assert.rejects(start('a', {}, { ...base,
    health: async () => ({ waiting: 502 }) }), /12 minutes/);
  assert.deepEqual(base.ended, ['p', 'p']);
  assert.throws(() => loadState('a'), /start/);
});

test('the command line', () => {
  const p = parse(['drag', '1', '2', '3', '4', '--lane', 'study-a']);
  assert.deepEqual([p.cmd, p.lane, p.args],
    ['drag', 'study-a', { x: '1', y: '2', x2: '3', y2: '4' }]);
  assert.equal(parse(['look', '--full']).args.full, true);
  assert.equal(parse([]).cmd, 'help');
  assert.equal(needsProxy({ HTTPS_PROXY: 'p' }), true);
  assert.equal(needsProxy({ HTTPS_PROXY: 'p', NODE_USE_ENV_PROXY: '1' }),
    false);
});
