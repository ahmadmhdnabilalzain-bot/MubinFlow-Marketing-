// A day written by the website tools is the UAE's (UTC+4): at 21:00 UTC
// on 31 December it is already 1 January in Dubai.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';
import { specFromPage } from './lib/site-layer-spec.mjs';
import { buildList } from './lib/site-plan-rules.mjs';
import { planFaults } from './lib/site-plan-checks.mjs';
import { watchLaunch } from './lib/site-launch-step.mjs';

register();
const EVE = Date.parse('2026-12-31T21:00:00Z');
const clock = (t) => t.mock.timers.enable({ apis: ['Date'], now: EVE });

test('audit-finish-day: the date a built page is stamped with', (t) => {
  clock(t);
  const { spec } = specFromPage({ client: 'demo' },
    '<html lang="en"><title>T</title><p>W.</p>',
    { origin: 'https://demo.example' });
  assert.equal(spec.now, '2027-01-01');
});

test('audit-finish-day: build list dates and their check', (t) => {
  clock(t);
  const f = { live: [], products: [], pages: [], language: 'English' };
  assert.equal(buildList(f)[0].due, '2027-01-15');
  const faults = planFaults({ body: { buildList: [{ task: 'x',
    due: '2026-12-31' }] } }, { ...f, legal: {} });
  assert.ok(faults.some((x) => /date in the past/.test(x)), faults.join());
});

test('audit-finish-day: one team notice for each UAE day', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'day-'));
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify({ client: 'demo', siteLaunch: {
    live: { url: 'https://www.demo.example', mark: 'm', action: '/f' } } }));
  let now = Date.parse('2026-12-31T19:00:00Z');
  const told = [];
  const deps = { tools: { now: () => now }, tell: async () => told.push(now),
    http: async () => ({ status: 200, headers: {}, body: new TextEncoder()
      .encode('{"ready":true,"overdue":1}') }) };
  const look = () => watchLaunch({ file, jobNumber: 'J', deps });
  await look();
  now = EVE;
  await look();
  assert.equal(told.length, 2);
});
