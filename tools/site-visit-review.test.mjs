// The review's other faults, and the breakages that once passed
// unnoticed: machines end, are ended, are confirmed, are never ended by
// mistake; parts and downloads resume; what arrives is checked.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { terminate } from './lib/visit/agent/end.mjs';
import { agent, CLOSE_MS, IDLE_MS, live, MAX_MS } from
  './lib/visit/agent/serve.mjs';
import { put } from './lib/visit/agent/shelf.mjs';
import { capAt, CARDS, end, rent, spare } from './lib/visit/rent.mjs';
import { fetchFile, loadState, saveState } from './lib/visit/client.mjs';
import { upload } from './lib/visit/kept.mjs';
import { keepCommand, store } from './lib/visit/keep-cli.mjs';
import { stop } from './site-visit.mjs';
import { run, standIn } from './lib/visit/standin.mjs';
import { ask } from './lib/visit/watch.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
process.env.SITE_VISIT_HOME = tmp;
process.env.MF_JOBS_ROOT = path.join(tmp, 'jobs');
const quick = async () => {};

test('a machine looks at itself, and ends when idle', () => {
  let now = 0;
  const ticks = [];
  const ends = [];
  live({ clock: () => now, terminate: (w) => ends.push(w) },
    (fn, ms) => ticks.push([fn, ms]));
  assert.equal(ticks[0][1], 10_000);
  now = IDLE_MS;
  ticks[0][0]();
  assert.equal(ends.length, 1);
  for (const f of ['main.mjs', 'keeper.mjs']) {
    assert.match(fs.readFileSync(`tools/lib/visit/agent/${f}`, 'utf8'),
      /= live\(\{ clock: Date\.now, terminate/);
  }
});

test('S6: a recording is activity, and is closed before the limit', () => {
  let now = 0;
  let closed = 0;
  const ends = [];
  const life = live({ clock: () => now, terminate: (w) => ends.push(w),
    recording: () => closed === 0, close: () => { closed += 1; } }, () => {});
  now = 3 * IDLE_MS;
  assert.equal(life.tick(), '', 'recording is not idleness');
  assert.equal(closed, 0);
  now = MAX_MS - CLOSE_MS;
  life.tick();
  assert.equal(closed, 1);
});

test('S6: none starts near the limit, a dead recorder is said', async () => {
  const m = standIn();
  m.closing = () => true;
  await assert.rejects(run(m, 'record', { on: 'on' }), /4 hours/);
  for (const over of [{ exit: 1 }, { seconds: 0 }]) {
    const b = standIn(over);
    await run(b, 'record', { on: 'on' });
    await assert.rejects(run(b, 'record', { on: 'off' }), /recorder failed/);
  }
  const r = standIn();
  await run(r, 'record', { on: 'on' });
  await assert.rejects(run(r, 'proof'), /stop the recording/);
});

test('the machine\'s own end call ends it, by its own id', async () => {
  const sent = [];
  await terminate('test', { RUNPOD_API_KEY: 'key', RUNPOD_POD_ID: 'me',
    VISIT_API: 'http://api' }, async (url, init) => {
    sent.push([url, init]);
    return { status: 200 };
  }, quick, 1);
  assert.match(sent[0][1].body, /podTerminate\(input: \{podId: .{0,3}me/);
  assert.equal(sent[0][1].headers.authorization, 'Bearer key');
});

test('the boot\'s end call ends the machine, and a hang is bounded', () => {
  const sh = fs.readFileSync('tools/lib/visit/agent/boot.sh', 'utf8');
  const fn = sh.slice(sh.indexOf('end_machine() {'),
    sh.indexOf('\n}\n') + 3);
  const out = execFileSync('bash', ['-c', `sleep() { :; }
curl() { printf '%s ' "$@"; }
${fn}
RUNPOD_POD_ID=me VISIT_API=http://api end_machine`]).toString();
  assert.match(out, /http:\/\/api/);
  assert.match(out, /podTerminate.*me/);
  assert.match(sh, /sleep 900; \[ -f \/visit-up \] \|\| end_machine/);
});

/** A stand-in RunPod that keeps its list of machines. */
function cloud(pods, { balance = 50, stubborn = false, lost = false } = {}) {
  const log = [];
  const gql = async (q, v) => {
    if (q.includes('myself')) {
      return { myself: { clientBalance: balance, pods: [...pods] } };
    }
    if (q.includes('gpuTypes')) {
      return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
    }
    if (q.includes('Terminate')) {
      log.push(['end', v.i.podId]);
      if (!stubborn) pods.splice(pods.findIndex((p) => p.id === v.i.podId), 1);
      return {};
    }
    log.push(['rent', v.i.name]);
    pods.push({ id: 'new', name: v.i.name, costPerHr: 1 });
    if (lost) throw new Error('the answer was lost');
    return { podFindAndDeployOnDemand: { id: 'new', costPerHr: 1 } };
  };
  return { gql, log };
}

test('S5: a lane already running is left alone without --replace', async () => {
  const c = cloud([{ id: 'live', name: 'mf-site-visit-a' }]);
  await assert.rejects(rent({ lane: 'a', token: 't', gql: c.gql,
    cap: () => {} }), /already running/);
  assert.equal(c.log.length, 0);
  await rent({ lane: 'a', token: 't', gql: c.gql, cap: () => {},
    replace: true });
  assert.deepEqual(c.log[0], ['end', 'live']);
});

test('S8: a lost answer takes the machine that started, not more', async () => {
  const c = cloud([], { lost: true });
  const r = await rent({ lane: 'a', token: 't', gql: c.gql, cap: () => {} });
  assert.equal(r.id, 'new');
  assert.equal(c.log.filter((l) => l[0] === 'rent').length, 1);
});

test('the credit floor counts the machines already running', async () => {
  assert.equal(spare({ clientBalance: 10, pods: [{ costPerHr: 1.5 }] }), 7);
  const c = cloud([{ id: 'x', name: 'other', costPerHr: 4.5 }],
    { balance: 10 });
  await assert.rejects(rent({ lane: 'a', token: 't', gql: c.gql,
    cap: () => {} }), /credit covers/);
});

test('ending writes the cap first and is confirmed', async () => {
  capAt(12.345);
  const file = path.join(tmp,
    'jobs/internal/INT-site-visit/order-file/cap.json');
  assert.deepEqual(JSON.parse(fs.readFileSync(file)), { capUsd: 12.35 });
  const caps = [];
  const c = cloud([{ id: 'p', name: 'n' }]);
  await end('p', c.gql, (usd) => caps.push(usd), quick);
  assert.deepEqual([caps, c.log], [[50], [['end', 'p']]]);
  const s = cloud([{ id: 'p', name: 'n' }], { stubborn: true });
  await assert.rejects(end('p', s.gql, () => {}, quick), /still listed/);
});

test('stop ends the lane\'s own machine and no other', async () => {
  const ended = [];
  const d = (name) => ({ end: async (id) => ended.push(id),
    ask: async () => ({ unfetched: [] }),
    pods: async () => ({ pods: [{ id: 'm', name }] }) });
  saveState('a', { id: 'm', at: 0, usdPerHour: 1 });
  await stop('a', d('gpu-studio'));
  assert.deepEqual(ended, []);
  saveState('a', { id: 'm', at: 0, usdPerHour: 1 });
  await stop('a', d('mf-site-visit-a'));
  assert.deepEqual(ended, ['m']);
  saveState('a.store', { id: 'k', card: 'cpu' });
  await keepCommand('kept', ['stop'], 'a', {}, async (id) => ended.push(id));
  assert.deepEqual(ended, ['m', 'k']);
  assert.throws(() => loadState('a.store'));
});

test('one failed check never ends the store machine', async () => {
  saveState('b.store', { id: 'k' });
  let checks = 0;
  const got = await store('b', { sleep: quick, health: async () =>
    ((checks += 1) < 3 ? { waiting: 502 } : { ready: true, store: 2 }),
  rentKeeper: async () => assert.fail('rented'), terminate: assert.fail });
  assert.equal(got.id, 'k');
});

test('a resent part lands once', async () => {
  const file = path.join(tmp, 'p.bin');
  const send = (text, at) => put([Buffer.from(text)], file, 'abcdef0123',
    at, () => 1e12);
  await send('ab', 0);
  await send('cd', 2);
  await send('cd', 2);
  assert.equal(fs.readFileSync(`${file}.part-abcdef0123`, 'utf8'), 'abcd');
});

test('a cut download is taken up again, and checked by sum', async () => {
  const asked = [];
  const body = (from, cut) => (async function* parts() {
    yield Buffer.from('abcdefgh'.slice(from, cut ?? 8));
    if (cut) throw new Error('cut');
  })();
  const machine = (sha256) => async (url, init) => {
    if (url.includes('/sum/')) return { json: async () => ({ sha256 }) };
    const from = Number(/(\d+)-/.exec(init.headers.range)[1]);
    asked.push(from);
    return { ok: true, body: body(from, from ? null : 3),
      headers: new Headers({ 'content-length': String(8 - from) }) };
  };
  const sum = createHash('sha256').update('abcdefgh').digest('hex');
  const got = await fetchFile({ id: 'x' }, 'f', tmp, machine(sum));
  assert.equal(fs.readFileSync(got, 'utf8'), 'abcdefgh');
  assert.deepEqual(asked, [0, 3]);
  await assert.rejects(fetchFile({ id: 'x' }, 'f', tmp, machine('00')),
    /different/);
});

test('an upload the store got wrong is refused here too', async () => {
  const f = path.join(tmp, 'u.mp4');
  fs.writeFileSync(f, 'data');
  const via = async () => new Response(JSON.stringify({ bytes: 4,
    sha256: 'other' }));
  await assert.rejects(upload({ id: 'x' }, 'site', f, 'l', via), /whole/);
});

test('a cut-off or refused Gemini answer is not an account', async () => {
  const part = path.join(tmp, 'part.mp4');
  fs.writeFileSync(part, 'x');
  const usage = { job: 'INT-site-visit', step: 'watch', role: 'motion-notes' };
  for (const c of [{ finishReason: 'MAX_TOKENS',
    content: { parts: [{ text: 'half' }] } }, undefined]) {
    await assert.rejects(ask(part, usage, async () => new Response(
      JSON.stringify({ candidates: c ? [c] : [] }))), /nothing is filed/);
  }
});

test('stop refuses while a recording is only on the machine', async () => {
  const ended = [];
  const d = { end: async (id) => ended.push(id),
    ask: async () => ({ unfetched: ['rec-a.mp4'] }),
    pods: async () => ({ pods: [{ id: 'm', name: 'mf-site-visit-c' }] }) };
  saveState('c', { id: 'm', at: 0, usdPerHour: 1 });
  await assert.rejects(stop('c', d), /rec-a\.mp4/);
  assert.deepEqual(ended, []);
  await stop('c', d, { discard: true });
  assert.deepEqual(ended, ['m']);
});

test('a recording counts as fetched once its sum is asked', async () => {
  const m = standIn();
  m.unfetched = new Set();
  await run(m, 'record', { on: 'on' });
  const off = await run(m, 'record', { on: 'off' });
  assert.deepEqual((await run(m, 'status')).unfetched, [off.recording]);
  const taken = (name) => m.unfetched.delete(name);
  const srv = agent({ token: 'k', dir: tmp, life: { begin() {}, end() {} },
    taken, run: async () => ({}) });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  fs.writeFileSync(path.join(tmp, off.recording), 'x');
  await fetch(`http://127.0.0.1:${srv.address().port}/sum/${off.recording}`,
    { headers: { 'x-token': 'k' } });
  srv.close();
  assert.equal(m.unfetched.size, 0);
});
