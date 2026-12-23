// The second review's other faults: one volume, endings never refused by
// the cap, no second machine on a doubt, one start at a time, machine
// hours in the spend log, no key in the boot log, and the small ones.
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { drawRefusal } from './lib/visit/agent/guards.mjs';
import { agent } from './lib/visit/agent/serve.mjs';
import { done, list, put, room } from './lib/visit/agent/shelf.mjs';
import { lock } from './lib/visit/client.mjs';
import { keep } from './lib/visit/keep-cli.mjs';
import { CARDS, capAt, rent } from './lib/visit/rent.mjs';
import { charge } from './lib/visit/money.mjs';
import { keeperInput, volume } from './lib/visit/store.mjs';
import { isPaid } from './lib/usage-meter.mjs';
import { jobDir, readCap } from './lib/usage.mjs';

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'safe2-'));
Object.assign(process.env, { SITE_VISIT_HOME: tmp,
  MF_JOBS_ROOT: path.join(tmp, 'jobs'), MF_SPEND_ROOT:
  path.join(tmp, 'spend') });
const quick = async () => {};

test('4: the volume is never made again, and two are an error', async () => {
  const made = [];
  const cloud = (vols) => async (q) => (q.includes('create')
    ? made.push(q) : { myself: { networkVolumes: vols } });
  const one = { id: '1', name: 'mf-site-study' };
  assert.equal((await volume(cloud([one]))).id, '1');
  await assert.rejects(volume(cloud([])), /not listed/);
  await assert.rejects(volume(cloud([one, { ...one, id: '2' }])), /two/);
  assert.equal(made.length, 0);
});

const ask = (query) => ({ provider: 'runpod', method: 'POST',
  path: '/graphql', json: { query } });

test('5: ending is never held against a cap; renting is', () => {
  assert.equal(isPaid(ask('mutation($i:X!){podTerminate(input:$i)}')), false);
  assert.equal(isPaid(ask('mutation{podTerminate(input:{}) '
    + 'podFindAndDeployOnDemand(input:{}){id}}')), true);
  assert.equal(isPaid(ask('mutation{deployCpuPod(input:{}){id}}')), true);
});

test('5: the cap allows the credit on top of what is already held', () => {
  const dir = jobDir(process.env.MF_JOBS_ROOT, 'INT-site-visit');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'usage.jsonl'), `${JSON.stringify({
    callId: 'a', costUsd: 'unknown', estimateUsd: 30, outcome: 'ok' })}\n`);
  capAt(10);
  assert.equal(readCap(dir), 40);
});

test('6: a doubt about a rental stops it, no second machine', async () => {
  let asked = 0;
  let listed = 0;
  const gql = async (q) => {
    if (q.includes('gpuTypes')) {
      return { gpuTypes: CARDS.map((id) => ({ id, securePrice: 1 })) };
    }
    if (q.includes('myself')) {
      if ((listed += 1) > 1) throw new Error('list failed');
      return { myself: { clientBalance: 50, pods: [] } };
    }
    asked += 1;
    throw new Error('the answer was lost');
  };
  await assert.rejects(rent({ lane: 'a', token: 't', gql, cap: () => {} }),
    /cannot tell/);
  assert.equal(asked, 1);
});

test('7: one start at a time on a lane', () => {
  const free = lock('a');
  assert.throws(() => lock('a'), /already starting/);
  free();
  lock('a')();
  fs.writeFileSync(path.join(tmp, 'b.lock'), '999999999');
  lock('b')();
});

test('8: machine hours are in the spend log, with no machine id', () => {
  const line = charge({ id: 'secretpod', card: 'RTX', usdPerHour: 1,
    at: 0 }, { now: 1800_000 });
  assert.equal(line.costUsd, 0.5);
  assert.equal(line.basis, 'estimate');
  assert.equal(charge({ id: 'p', card: 'c', at: 0 }, { billed: 0.3 }).basis,
    'reported');
  const text = fs.readdirSync(path.join(tmp, 'spend')).map((f) =>
    fs.readFileSync(path.join(tmp, 'spend', f), 'utf8')).join('');
  assert.match(text, /machine-time/);
  assert.doesNotMatch(text, /secretpod/);
});

test('9: the boot log never holds the pod\'s key', () => {
  const sh = fs.readFileSync('tools/lib/visit/agent/boot.sh', 'utf8');
  const fn = sh.slice(sh.indexOf('end_machine() {'),
    sh.indexOf('\n}\n') + 3);
  const out = execFileSync('bash', ['-c', `exec 2>&1
RUNPOD_API_KEY=topsecret; VISIT_API=x
sleep() { :; }
curl() { :; }
${fn}
set -x
end_machine`]).toString();
  assert.doesNotMatch(out, /topsecret/);
});

test('10: every request marks the machine busy', async () => {
  let begun = 0;
  const srv = agent({ token: 'k', dir: tmp, run: async () => ({}),
    life: { begin: () => { begun += 1; }, end() {} } });
  await new Promise((r) => srv.listen(0, '127.0.0.1', r));
  await fetch(`http://127.0.0.1:${srv.address().port}/`,
    { headers: { 'x-token': 'k' } });
  srv.close();
  assert.equal(begun, 1);
});

test('10: the store machine has a hard end, software is refused', () => {
  const i = keeperInput({ size: 's', name: 'n', token: 't', now: 0,
    vol: { id: 'v', dataCenterId: 'd', size: 40 } });
  assert.equal(Date.parse(i.terminateAfter), 5.25 * 3600_000);
  assert.match(drawRefusal({ renderer: 'ANGLE (NVIDIA, SwiftShader driver)',
    fps: 60, shown: 60 }), /software/);
});

test('a done asked again after success succeeds', async () => {
  const file = path.join(tmp, 'vol/site/f.bin');
  await put([Buffer.from('abc')], file, 'abcdef0123', 0, () => 1e12);
  const sum = createHash('sha256').update('abc').digest('hex');
  await done(file, 'abcdef0123', 3, sum);
  assert.equal((await done(file, 'abcdef0123', 3, sum)).bytes, 3);
  const twin = path.join(tmp, 'vol/other/g.bin');
  await put([Buffer.from('abc')], twin, 'abcdef0123', 0, () => 1e12);
  await done(twin, 'abcdef0123', 3, sum);
  assert.equal(fs.statSync(twin).ino, fs.statSync(file).ino, 'kept once');
  assert.equal(list(path.join(tmp, 'vol')).length, 2);
  assert.equal(room(path.join(tmp, 'vol'), { gb: 1 }) <= 1e9 - 3, true);
});

test('keep stamps each name, reports each file and carries on', async () => {
  const sent = [];
  const files = ['a.mp4', 'b.mp4'].map((n) => {
    const f = path.join(tmp, n);
    fs.writeFileSync(f, n);
    fs.utimesSync(f, 0, 0);
    return f;
  });
  const r = await keep({}, 'site', files, 'l', { fetchKept: quick,
    upload: async (_s, _site, f, _l, _fn, _p, name) => {
      if (f.endsWith('a.mp4')) throw new Error('already kept');
      sent.push(name);
      return { name, bytes: 1 };
    } });
  assert.deepEqual(sent, ['19700101-000000-l-b.mp4']);
  assert.equal(r.failed[0].why, 'already kept');
  assert.equal(r.kept.length, 1);
});
