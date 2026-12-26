// What the team is told at a way back through the order's own file.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import './lib/made-own-site.mjs';
import { askRollback, siteLaunchStep } from './lib/site-launch-step.mjs';

register();
const load = (p) => import(new URL(`../packages/site-deploy/${p}`,
  import.meta.url).href);

/** An order live once on a stand-in host, and what reaches the team. */
async function world(kind) {
  const { fakePlatform } = await load('tests/fake-platforms.ts');
  const { inputOf, siteOf } = await load('tests/launch-kit.ts');
  const { goLiveElsewhere } = await load('src/index.ts');
  const host = fakePlatform(kind, 'demo.example');
  let state = {};
  const i = inputOf(kind, host.http, { files: siteOf('Demo'),
    state: structuredClone(state) });
  const done = await goLiveElsewhere({ ...i,
    save: (s) => { state = structuredClone(s); } });
  assert.equal(done.ok, true, done.message);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'way-back-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'D-1',
    client: i.host.client, jobNumber: 'J-1', signed: ['website-build'],
    live: true,
    hosting: { domain: 'demo.example' }, siteLaunch: state,
    hostAccess: { ref: i.host.ref, hostType: kind, facts: i.host.facts } }));
  const told = [], matters = [];
  const deps = { env: {}, options: i.options, sleep: async () => {},
    backups: () => i.backups, matterDone: async () => {},
    tell: async (...a) => { told.push(a[2]); },
    matter: async (...a) => { matters.push(a[2]); } };
  askRollback(file);
  const back = () => siteLaunchStep({ file, step: 'site-rollback',
    jobNumber: 'J-1', deps });
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8'));
  return { host, back, told, matters, read };
}

test('vercel: the team is told their pushes now wait', async () => {
  const w = await world('vercel');
  assert.equal((await w.back()).ok, true);
  assert.equal(w.told.filter((t) => /no longer puts/.test(t)).length, 1);
});

test('netlify: nothing of the kind is said', async () => {
  const w = await world('netlify');
  await w.back();
  assert.equal(w.told.filter((t) => /no longer puts/.test(t)).length, 0);
});

test('netlify: a lock stops the way back and is a matter', async () => {
  const w = await world('netlify');
  w.host.state.locked = true;
  assert.equal((await w.back()).ok, false);
  assert.equal(w.matters.length, 1);
  assert.match(w.matters[0], /locked/);
});

test('a first launch taken back leaves the order not live', async () => {
  const w = await world('netlify');
  assert.equal(w.read().live, true);
  assert.equal((await w.back()).ok, true);
  assert.equal(w.read().live, false);
});
