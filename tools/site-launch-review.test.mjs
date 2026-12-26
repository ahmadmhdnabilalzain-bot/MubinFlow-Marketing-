// Review of the launch's way back through the order's own file: a stop
// between the way back and the note of it, and a host that fails once.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test, { mock } from 'node:test';
import { register } from 'tsx/esm/api';
import './lib/made-own-site.mjs';
import { askRollback, siteLaunchStep } from './lib/site-launch-step.mjs';

register();
const load = (p) => import(new URL(`../packages/site-deploy/${p}`,
  import.meta.url).href);

/** An order whose site has gone live twice on a stand-in Netlify. */
async function world() {
  const { fakePlatform } = await load('tests/fake-platforms.ts');
  const { inputOf, siteOf } = await load('tests/launch-kit.ts');
  const { goLiveElsewhere } = await load('src/index.ts');
  const host = fakePlatform('netlify', 'demo.example');
  let state = {};
  const stores = [];
  for (const title of ['Demo', 'Two']) {
    const i = inputOf('netlify', host.http, { files: siteOf(title),
      state: structuredClone(state) });
    const done = await goLiveElsewhere({ ...i,
      save: (s) => { state = structuredClone(s); } });
    assert.equal(done.ok, true, done.message);
    stores.push(i);
  }
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'review-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'D-1', client:
    stores[0].host.client, jobNumber: 'J-1', signed: ['website-build'],
  hosting: { domain: 'demo.example' }, siteLaunch: state,
  hostAccess: { ref: stores[0].host.ref, hostType: 'netlify',
    facts: stores[0].host.facts } }));
  const deps = { env: {}, options: stores[0].options, sleep: async () => {},
    backups: () => stores[0].backups, tell: async () => {},
    matter: async () => {}, matterDone: async () => {} };
  const back = () => siteLaunchStep({ file, step: 'site-rollback',
    jobNumber: 'J-1', deps });
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8')).siteLaunch;
  return { host, file, deps, back, read, first: state.previous.deployId,
    second: state.live.deployId };
}

test('a stop after the way back goes back one step, not two', async () => {
  const w = await world();
  askRollback(w.file);
  const real = fs.renameSync;
  let dead = false;
  // the process stops at the first write after the way back is on record
  const at = mock.method(fs, 'renameSync', (a, b) => {
    if (dead) throw new Error('stopped');
    real(a, b);
    if (b === w.file && w.read().live?.deployId === w.first) dead = true;
  });
  await w.back().catch(() => undefined);
  at.mock.restore();
  assert.equal(w.host.state.live, w.first);
  const { launchDue } = await import('./lib/site-launch-due.mjs');
  const env = { MARKETING_SITE_STAGING_ACCOUNT_ID: 'o' };
  const order = JSON.parse(fs.readFileSync(w.file, 'utf8'));
  if (launchDue(order, env) === 'site-rollback') await w.back();
  assert.equal(w.host.state.live, w.first);
});

test('a way back the host failed is asked again', async () => {
  const w = await world();
  askRollback(w.file);
  w.host.state.promoteFails = true;
  assert.equal((await w.back()).ok, false);
  assert.equal(w.read().live.deployId, w.second, 'still on record as live');
  assert.equal(typeof w.read().rollbackAsked, 'number', 'kept');
  w.host.state.promoteFails = false;
  assert.equal((await w.back()).ok, true);
  assert.equal(w.host.state.live, w.first);
});
