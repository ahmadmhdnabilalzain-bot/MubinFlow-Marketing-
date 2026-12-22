// The Start press is counted under the signed plan's event name, on the
// button that opens the app, and nowhere else.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIENT_APP } from './lib/site-cta.mjs';
import { clickEvent } from './lib/site-build/pages/clicks.mjs';

const page = { name: 'Marketing' };
const events = [{ event: 'contact_request_sent' },
  { event: 'marketing_start_clicked' }];

test('the app button takes the plan\'s click event', () => {
  assert.equal(clickEvent(page, { events }, CLIENT_APP),
    'marketing_start_clicked');
});

test('no plan, or another button, counts nothing', () => {
  assert.equal(clickEvent(page, {}, CLIENT_APP), null);
  assert.equal(clickEvent(page, { events }, '/contact#form'), null);
  assert.equal(clickEvent({ name: 'Insurance Brokers' }, { events },
    CLIENT_APP), null);
});
