// The second review's measure: no recording may be lost. A machine that
// cannot answer is not ended, a take counts as fetched only when the
// client says it holds it, every take is listed from its first frame,
// and each is copied to the store by itself before any end.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { agent } from './lib/visit/agent/serve.mjs';
import { copier } from './lib/visit/agent/copier.mjs';
import { keeper } from './lib/visit/agent/keeper.mjs';
import { fetchFile, saveState } from './lib/visit/client.mjs';
import { CARDS, rent } from './lib/visit/rent.mjs';
import { mayReplace, stop } from './site-visit.mjs';
import { run, standIn } from './lib/visit/standin.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'safe-'));
process.env.SITE_VISIT_HOME = tmp;
const pods = async () => ({ pods: [{ id: 'm', name: 'mf-site-visit-a' }] });

test('1: a machine that cannot be asked is not ended', async () => {
  const ended = [];
  const d = { pods, end: async (id) => ended.push(id),
    ask: async () => { throw new Error('the machine answered 502'); } };
  saveState('a', { id: 'm', at: 0, usdPerHour: 1 });
  await assert.rejects(stop('a', d), /not stopped.*502/s);
  assert.deepEqual(ended, []);
  await stop('a', d, { discard: true });
  assert.deepEqual(ended, ['m']);
});

test('2: asking for a sum does not mark a take fetched', async () => {
  const m = standIn();
  m.unfetched = new Set(['rec-a.mp4']);
  fs.writeFileSync(path.join(tmp, 'rec-a.mp4'), 'abc');
  const srv = agent({ token: 'k', dir: tmp, life: { begin() {}, end() {} },
    taken: (n) => m.unfetched.delete(n), run: async () => ({}) });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  await fetch(`http://127.0.0.1:${srv.address().port}/sum/rec-a.mp4`,
    { headers: { 'x-token': 'k' } });
  srv.close();
  assert.equal(m.unfetched.size, 1);
  m.hash = async () => 'right';
  await run(m, 'taken', { name: 'rec-a.mp4', sha256: 'wrong' });
  assert.equal(m.unfetched.size, 1);
  await run(m, 'taken', { name: 'rec-a.mp4', sha256: 'right' });
  assert.equal(m.unfetched.size, 0);
});

test('2: the client says so only once it holds the file', async () => {
  const said = [];
  const sum = createHash('sha256').update('abc').digest('hex');
  const machine = (sha256) => async (url, init) => {
    if (init.method === 'POST') {
      said.push(JSON.parse(init.body));
      return new Response(JSON.stringify({ ok: true, result: {} }));
    }
    if (url.includes('/sum/')) return new Response(JSON.stringify({ sha256 }));
    return new Response('abc', { headers: { 'content-length': '3' } });
  };
  await assert.rejects(fetchFile({ id: 'x' }, 'r', tmp, machine('00')));
  assert.equal(said.length, 0);
  await fetchFile({ id: 'x' }, 'r', tmp, machine(sum));
  assert.deepEqual(said, [{ cmd: 'taken', args: { name: 'r', sha256: sum } }]);
});

test('3: a take is listed from its start, whatever becomes of it',
  async () => {
    for (const over of [{}, { exit: 1 }]) {
      const m = standIn(over);
      m.unfetched = new Set();
      const on = await run(m, 'record', { on: 'on' });
      assert.deepEqual([...m.unfetched], [on.recording]);
      await run(m, 'record', { on: 'off' }).catch(() => {});
      assert.deepEqual([...m.unfetched], [on.recording]);
    }
  });

test('3: a dead recorder does not stay "on"', async () => {
  const m = standIn({ dies: true });
  m.unfetched = new Set();
  await run(m, 'record', { on: 'on' });
  await new Promise((r) => setImmediate(r));
  assert.equal(m.rec.on(), null);
  assert.equal(m.unfetched.size, 1);
});

test('3: --replace ends no machine that may hold takes', async () => {
  saveState('a', { id: 'm' });
  const ask = async () => ({ unfetched: ['rec-a.mp4'] });
  assert.equal(await mayReplace('a', { id: 'm' }, {}, ask), false);
  assert.equal(await mayReplace('a', { id: 'other' }, {}, ask), false);
  assert.equal(await mayReplace('a', { id: 'm' }, {},
    async () => { throw new Error('502'); }), false);
  assert.equal(await mayReplace('a', { id: 'm' }, {},
    async () => ({ unfetched: [] })), true);
  assert.equal(await mayReplace('a', { id: 'x' }, { discard: true }, ask),
    true);
  const gql = async (q) => (q.includes('myself') ? { myself: {
    clientBalance: 50, pods: [{ id: 'm', name: 'mf-site-visit-a' }] } }
    : { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) });
  await assert.rejects(rent({ lane: 'a', token: 't', gql, cap: () => {},
    replace: true, may: async () => false }), /recordings/);
});

test('3: each take is copied to the store by itself, once', async () => {
  const root = fs.mkdtempSync(path.join(tmp, 'vol-'));
  const srv = keeper({ token: 'k', root, life: { begin() {}, end() {} } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${srv.address().port}`;
  const via = (url, init) => fetch(url.replace(/^https:\/\/[^/]+/, base),
    init);
  const dir = fs.mkdtempSync(path.join(tmp, 'take-'));
  fs.writeFileSync(path.join(dir, 'rec-b.mp4'), 'take');
  const unfetched = new Set(['rec-b.mp4']);
  const c = copier({ dir, lane: 'b', unfetched, fetchFn: via,
    ping: () => {} });
  c.add('rec-b.mp4');
  assert.equal(unfetched.size, 1, 'kept until a store is known');
  c.use({ id: 'x', token: 'k' });
  assert.equal(await c.wait(5000), true);
  srv.close();
  assert.deepEqual([unfetched.size, c.stored()], [0, ['takes-b/rec-b.mp4']]);
  assert.equal(fs.readFileSync(path.join(root, 'takes-b/rec-b.mp4'), 'utf8'),
    'take');
});

test('3: an end waits for a running copy, within its limit', async () => {
  const c = copier({ dir: tmp, lane: 'c', unfetched: new Set(),
    upload: () => new Promise(() => {}), ping: () => {} });
  c.use({ id: 'x', token: 'k' });
  c.add('rec-c.mp4');
  assert.equal(c.busy(), true);
  assert.equal(await c.wait(20), false);
  const main = fs.readFileSync('tools/lib/visit/agent/main.mjs', 'utf8');
  assert.match(main, /await m\.copy\.wait\(COPY_MS\)/);
});
