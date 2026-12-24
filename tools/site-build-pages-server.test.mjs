// The server's configuration comes from the signed documents and is one
// the Worker's own form spec accepts.
import test from 'node:test';
import assert from 'node:assert/strict';
import { FormSpec } from '../packages/site-forms/src/spec.ts';
import { consentLine } from '../packages/site-forms/src/consent.ts';
import { serverConfig } from './lib/site-build/pages/server.mjs';

const line = { en: 'I agree as written on the page.', ar: 'أوافق' };
const ctx = { languages: ['en', 'ar'], formKey: 'contact', brand: 'MubinFlow',
  contactForm: { consent: line },
  pages: [{ key: 'contact', copy: {} }], first: { groups: [
    { product: { en: 'MubinFlow - Insurance Brokers' } }] },
  events: [{ event: 'contact_request_sent',
    parameters: ['product', 'language'] }] };
const made = () => serverConfig({ client: 'demo-site' }, ctx);

test('the form spec is complete once the host adds the mailbox', () => {
  const spec = FormSpec.parse({ ...made().form,
    inbox: { to: 'team@demo.example' } });
  assert.equal(consentLine(spec, 'en'), line.en);
});

test('events and values come from the plan and the products', () => {
  assert.deepEqual(made().events,
    { contact_request_sent: ['product', 'language'] });
  assert.deepEqual(made().values.product,
    ['insurance-brokers', 'privacy-request']);
});

test('no address or key is in it, and no contact page no config', () => {
  assert.doesNotMatch(JSON.stringify(made()), /@|key/i);
  assert.equal(serverConfig({}, { ...ctx, pages: [] }), null);
});
