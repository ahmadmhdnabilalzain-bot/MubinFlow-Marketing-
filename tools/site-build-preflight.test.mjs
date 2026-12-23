// The paid build's check before spending (W-SITE-BUILD).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { approveAsStandIn } from './fixtures/site-client-approval.mjs';
import { preflight } from './lib/site-build/preflight.mjs';

const approved = (order) => {
  approveAsStandIn(order);
  return order;
};

const ready = () => ({ step: 'website-build', allowed: { ok: true },
  held: false, concept: {}, origin: 'https://example.test',
  env: { SITE_APP_URL: 'a', SITE_FORM_INBOX: 'b' },
  order: approved({ records: [],
    socialLinks: [{ url: 'https://example.test' }] }) });

test('a ready order has no hold and no note', () => {
  assert.deepEqual(preflight(ready()), { holds: [], notes: [] });
});

test('each missing input is named, and settings never by value', () => {
  const found = preflight({ ...ready(), step: 'website-design',
    allowed: { ok: false, reason: 'no spend rule' }, held: true,
    concept: null, origin: null, env: {}, order: {} });
  const said = found.holds.join('\n');
  for (const part of ['website-design', 'no spend rule', 'review is held',
    'not approved website-brief', 'not approved website-copy',
    'not approved arabic-brand-sheet',
    'concept', 'SITE_APP_URL', 'SITE_FORM_INBOX']) {
    assert.ok(said.includes(part), part);
  }
  assert.equal(found.notes.length, 2);
});

test('an inbox the owner has given does not hold the build', () => {
  const r = ready();
  r.order.hostSettings = [{ setting: 'SITE_FORM_INBOX',
    for: 'contact-inbox', given: true, on: '2026-12-21' }];
  assert.deepEqual(preflight({ ...r, env: { SITE_APP_URL: 'a' } }).holds,
    []);
  // the app's address goes into the pages: its row alone is not enough
  r.order.hostSettings.push({ setting: 'SITE_APP_URL', for: 'client-app',
    given: true, on: '2026-12-21' });
  assert.deepEqual(preflight({ ...r, env: {} }).holds,
    ['SITE_APP_URL is not set']);
});
