// What waits for a person keeps saying why at every tick, on the order
// the client's page and the team's page read, until the team clears it.
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { siteLaunchStep } from './lib/site-launch-step.mjs';

const hold = { fingerprint: 'f', n: 3, at: 1, code: 'theirs-live',
  why: 'a release of yours (x) went live while ours was building' };

test('a held launch says the same thing at the next ticks', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'held-'));
  const file = path.join(dir, 'order.json');
  fs.mkdirSync(path.join(dir, 'b'));
  fs.writeFileSync(path.join(dir, 'b', 'index.html'), '<html>');
  fs.writeFileSync(file, JSON.stringify({ orderId: 'D-1', client: 'demo',
    jobNumber: 'J-1', signed: ['website-build'],
    records: [{ artifact: 'website-build', buildDir: 'b',
      finished: '2026-12-23T08:00:00Z' }],
    siteLaunch: { failed: hold } }));
  const told = [], matters = [];
  const deps = { env: {}, tell: async (_c, _j, m) => told.push(m),
    matter: async (_c, _j, m) => matters.push(m) };
  for (let tick = 0; tick < 2; tick++) {
    const r = await siteLaunchStep({ file, step: 'site-live',
      jobNumber: 'J-1', deps });
    assert.equal(r.ok, false);
    const at = JSON.parse(fs.readFileSync(file, 'utf8')).siteLaunch;
    assert.equal(at.problem.code, 'theirs-live');
    assert.equal(at.failed.n, 3);
  }
  assert.equal(told.length, 1, 'told once');
  assert.match(matters.at(-1), /went live/);
});
