// We do not put a client's website on their host (4qt, 4rz): the order's
// live step refuses it and nothing is sent; only our own site's goes.
import { MADE_OWN_SITE } from './lib/made-own-site.mjs';
import assert from 'node:assert';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { launchDue } from './lib/site-launch-due.mjs';
import { siteLaunchStep } from './lib/site-launch-step.mjs';

const ENV = { MARKETING_SITE_STAGING_ACCOUNT_ID: 'x' };
const orderOf = (more) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'client-live-'));
  fs.mkdirSync(path.join(dir, 'build'));
  fs.writeFileSync(path.join(dir, 'build', 'index.html'), '<html></html>');
  const order = { client: 'demo-bakery', signed: ['website-build'],
    hosting: { host: 'cloudflare', domain: 'demo.example' },
    hostAccess: { ref: 'r', accountId: 'a' },
    approved: { stamp: 1, at: '2030-01-01T10:00:00Z' },
    records: [{ artifact: 'website-build', buildDir: 'build',
      finished: '2030-01-01T09:00:00Z' }], ...more };
  const file = path.join(dir, 'order.json');
  fs.writeFileSync(file, JSON.stringify(order));
  return { dir, file, order };
};

test('a client\'s order is refused at the live step', async () => {
  const { dir, file } = orderOf({ orderId: 'D-1' });
  let calls = 0;
  const http = async () => { calls += 1; throw new Error('no host'); };
  const r = await siteLaunchStep({ file, step: 'site-live',
    jobNumber: 'J-1', deps: { env: {}, options: { http } } });
  assert.match(r.message, /do not put a client's website live/);
  assert.strictEqual(calls, 0);
  fs.rmSync(dir, { recursive: true, force: true });
});

test('the live step is never due for a client\'s order', () => {
  const stamped = (more) => {
    const { dir, order } = orderOf(more);
    const stamp = `1|build|${order.records[0].finished}`;
    order.approved.stamp = stamp;
    order.siteLaunch = { staging: { stamp } };
    fs.rmSync(dir, { recursive: true, force: true });
    return launchDue(order, ENV);
  };
  assert.strictEqual(stamped({ orderId: 'D-1' }), null);
  assert.strictEqual(stamped({ orderId: MADE_OWN_SITE,
    ownSite: true }), 'site-live');
});
