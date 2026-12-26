// Which order is our own is said in one place, the site-deploy package's
// record. None is recorded now, so no order gets through its doors.
import assert from 'node:assert';
import test from 'node:test';
import { register } from 'tsx/esm/api';
import { ownLaunch } from './lib/site-launch-due.mjs';

register();
const { clientSite } = await import(
  '../packages/site-deploy/src/own-site.ts');

test('with none recorded every order is refused, the old one included', () => {
  for (const orderId of ['mubinflow-ae-site', 'nakhla-own-site', 'D-1']) {
    const own = ownLaunch({ orderId, ownSite: true,
      approved: { at: '2030-01-01T10:00:00Z' } });
    assert.match(clientSite(own)?.message ?? 'let through',
      /no order of our own site is recorded/, orderId);
  }
});
