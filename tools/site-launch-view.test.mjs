// What the client's page is told of their domain, and how the access
// given in the app reaches the order file.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { launchView } from './lib/site-launch-view.mjs';
import { storePicks, takeClientActs } from './lib/pick-lock.mjs';

const domain = { host: 'www.demo.example', target: 'demo.pages.dev',
  checkedAt: '2026-12-22T09:00:00.000Z' };
const of = (siteLaunch) => launchView({ siteLaunch })?.state ?? null;

test('the domain is waiting, then seen, then live', () => {
  assert.equal(launchView({}), null);
  assert.equal(of({}), null);
  assert.equal(of({ domain }), 'waiting');
  const seen = { ...domain, seenAt: domain.checkedAt };
  assert.equal(of({ domain: seen }), 'seen');
  assert.equal(of({ domain: seen,
    live: { url: 'https://www.demo.example' } }), 'live');
  assert.equal(of({ domain: seen,
    live: { url: 'https://old.demo.example' } }), 'seen');
});

test('access given, replaced and removed reaches the order', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'access-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, '{"records":[]}');
  const read = () => JSON.parse(fs.readFileSync(file, 'utf8')).hostAccess;
  const access = { accountId: 'a'.repeat(32),
    secretRef: 'secret:site-host:one' };
  assert.equal(takeClientActs(file, { access }), true);
  assert.deepEqual(read(), { ref: 'secret:site-host:one',
    accountId: 'a'.repeat(32) });
  assert.equal(takeClientActs(file, { access }), false);
  takeClientActs(file, { access: { ...access,
    secretRef: 'secret:site-host:two' } });
  assert.equal(read().ref, 'secret:site-host:two');
  takeClientActs(file, { access: { accountId: access.accountId } });
  assert.equal(read(), undefined);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('an unchanged reading of the domain writes nothing', async () => {
  const writes = [];
  let kept;
  const store = {
    get: async () => kept ? { ok: true, record: kept, version: 1 }
      : { ok: false },
    create: async (_c, _n, r) => { writes.push('create'); kept = r;
      return { ok: true }; },
    replace: async (_c, _n, r) => { writes.push('replace'); kept = r;
      return { ok: true }; } };
  const { report } = storePicks(store, () => domain.checkedAt);
  const view = { state: 'waiting', ...domain };
  await report('demo', 'MF-1', view);
  await report('demo', 'MF-1', view);
  await report('demo', 'MF-1', { ...view, state: 'seen' });
  assert.deepEqual(writes, ['create', 'replace']);
});
