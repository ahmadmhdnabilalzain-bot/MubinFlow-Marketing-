// The live step on a client's cPanel, through the order's own file: the
// approved inbox, the confirmations, the kept copy on disk and the
// team's queue.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { launchPrint } from './lib/launch-print.mjs';
import { askRollback, siteLaunchStep } from './lib/site-launch-step.mjs';

register();
const load = (p) => import(new URL(`../packages/site-deploy/${p}`,
  import.meta.url).href);
const TOKEN = 'cp-token-hosts-test';

test('cPanel: stuck, confirmed, live, and back', async () => {
  const { fakeCpanel, ROOT } = await load('tests/fake-cpanel.ts');
  const { build, tools } = await load('tests/launch-site.ts');
  const { opts } = await load('tests/kit.ts');
  const { hostBackups, confirmHostBackup, fingerprintOf, receiverFiles }
    = await load('src/index.ts');
  const { marketingMemoryStore } = await import(new URL(
    '../packages/marketing/src/marketing/index.ts', import.meta.url).href);
  const cp = await fakeCpanel(TOKEN);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hosts-'));
  const file = path.join(dir, 'order.json');
  const site = build('First words');
  for (const f of site.files) {
    fs.mkdirSync(path.dirname(path.join(dir, 'b', f.path)),
      { recursive: true });
    fs.writeFileSync(path.join(dir, 'b', f.path), f.bytes);
  }
  fs.writeFileSync(path.join(dir, 'b', 'logo.png'), 'new');
  fs.writeFileSync(path.join(dir, 'b.server.json'), site.config);
  cp.put(`${ROOT}/logo.png`, Buffer.from('their logo'));
  cp.put(`${ROOT}/index.html`, Buffer.from('<html>OLD'));
  const order = { orderId: 'D-1', jobNumber: 'J-1', client: 'demo-bakery',
    signed: ['website-build'], hosting: { host: 'other',
      domain: 'www.demo.example', inbox: 'orders@demo.example' },
    hostAccess: { ref: 'secret:site-host:abcd1234', hostType: 'cpanel',
      facts: { host: 'cp.demo.example', cpanelUser: 'u', docroot: ROOT } },
    records: [{ artifact: 'website-build', buildDir: 'b',
      finished: '2026-12-23T08:00:00Z' }] };
  fs.writeFileSync(file, JSON.stringify(order));
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  const shown = launchPrint(order, file, {});
  const store = marketingMemoryStore();
  const stuck = [], cleared = [], inboxes = [];
  // the form receiver answers as ready, on this machine
  const options = opts(async (r) => (r.url.startsWith('https://app.')
    ? { status: 200, headers: {}, body: new TextEncoder().encode(
      JSON.stringify({ handler: 'mf-form-server', ready: true })) }
    : cp.http(r)));
  options.secrets.open = async () => ({ ok: true, value: TOKEN });
  const { sealedBackups } = await import(new URL(
    '../packages/host-prod/src/sealed-backups.ts', import.meta.url).href);
  const rows = new Map();
  const sealed = sealedBackups({ get: async (k) => rows.get(k),
    put: async (k, v) => rows.set(k, v),
    keys: async (p) => [...rows.keys()].filter((k) => k.startsWith(p)),
    drop: async (k) => rows.delete(k) }, Buffer.alloc(32, 1),
  () => new Date().toISOString());
  const deps = { env: {}, options, sleep: async () => {},
    backups: (job) => sealed.for(job),
    tools: tools(), tell: async () => {},
    matter: async (_c, _j, why) => stuck.push(why),
    matterDone: async () => cleared.push(1),
    hostBackups: (h) => hostBackups(store, h),
    receive: async (i) => {
      inboxes.push(i.inbox);
      return { ok: true, files: receiverFiles(i.files,
        { base: 'https://app.example', site: 'j-1' }) };
    } };
  // staged and approved, as the flow records them
  const at = (await import('./lib/build-folder.mjs')).buildRecordOf(order);
  const { builtSite } = await import('./lib/build-folder.mjs');
  const built = builtSite(path.join(dir, 'b'));
  fs.writeFileSync(file, JSON.stringify({ ...order,
    approved: { ...shown, stamp: at.stamp, at: '2026-12-23T09:00:00Z',
      version: 1 }, siteLaunch: { staging: { stamp: at.stamp,
      url: 'https://s.example', at: 't',
      fingerprint: fingerprintOf(built.files, built.config) } } }));
  const live = () => siteLaunchStep({ file, step: 'site-live',
    jobNumber: 'J-1', deps });

  const held = await live();
  assert.equal(held.ok, false, held.message);
  const { problem } = read().siteLaunch;
  assert.deepEqual(problem.files, ['logo.png'], problem.message);
  assert.equal(stuck.length, 0);
  await confirmHostBackup(store, { host: { client: 'demo-bakery',
    ref: 'r', type: 'cpanel', facts: order.hostAccess.facts },
    files: problem.files, now: Date.now(), attempt: problem.attempt,
    stamps: problem.stamps, by: { kind: 'client', id: 'sara' } });
  cp.state.down = true;
  assert.equal((await live()).ok, false);
  assert.equal(stuck.length, 1, 'a host that fails reaches the queue');
  cp.state.down = false;
  const done = await live();
  assert.equal(done.ok, true, done.message);
  assert.equal(inboxes.at(-1), 'orders@demo.example');
  assert.equal(cleared.length, 1);
  // the copy is sealed, and none of it lies beside the order
  assert.equal(rows.size >= 1, true);
  assert.equal(fs.existsSync(path.join(dir, 'host-backups')), false);
  askRollback(file);
  const back = await siteLaunchStep({ file, step: 'site-rollback',
    jobNumber: 'J-1', deps });
  // logo.png was theirs and we hold no copy: never said to be put back
  assert.equal(back.ok, false);
  assert.match(back.message, /logo\.png/);
  assert.equal(String(cp.disk.get(`${ROOT}/index.html`)), '<html>OLD');
  assert.equal(read().siteLaunch.restore.pending, true, 'record kept');
  assert.ok(read().siteLaunch.rollbackAsked, 'still asked for');
  // the team closes it: nothing more is written and it is not put up
  const asked = read();
  fs.writeFileSync(file, JSON.stringify({ ...asked, siteLaunch: {
    ...asked.siteLaunch, closeRestore: 1 } }));
  const writes = cp.state.writes;
  const closed = await siteLaunchStep({ file, step: 'site-rollback',
    jobNumber: 'J-1', deps });
  assert.equal(closed.ok, true, closed.message);
  assert.equal(cp.state.writes, writes);
  assert.equal(read().siteLaunch.restore, undefined);
  assert.equal(read().siteLaunch.rolledBack, at.stamp);
  // a publish stopped part way is put back before anything else is asked,
  // even once the approval no longer covers the build
  const o = read();
  fs.writeFileSync(file, JSON.stringify({ ...o, approved: undefined,
    siteLaunch: { ...o.siteLaunch, rolledBack: undefined, restore: {
      key: 'none', place: 'cpanel|elsewhere', pending: true } } }));
  const { launchDue } = await import('./lib/site-launch-due.mjs');
  assert.equal(launchDue(read(), { MARKETING_SITE_STAGING_ACCOUNT_ID: 'o' }),
    'site-live');
  const half = await live();
  assert.match(half.message, /another host or folder/);
  cp.close();
  fs.rmSync(dir, { recursive: true, force: true });
});
