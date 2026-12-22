// Preview works without the app address and the inbox; the build records
// what is missing, so going live can refuse.
import test from 'node:test';
import assert from 'node:assert/strict';
import { CLIENT_APP } from './lib/site-cta.mjs';
import { needsOf, withPendingMark } from './lib/site-build/pages/needs.mjs';
import { linkOf } from './lib/site-build/render.mjs';

const ctx = { first: { groups: [] }, formKey: 'contact', captures: [],
  screens: {}, pages: [{ key: 'contact', name: 'Contact', copy: {
    callsToAction: [{ destination: CLIENT_APP }] } }] };

test('a missing app address and inbox are named', () => {
  const needs = needsOf({}, ctx);
  assert.equal(needs.length, 2);
  assert.match(needs.join(), /clientAppUrl.*formInbox/);
});

test('nothing is missing once both are given', () => {
  assert.deepEqual(needsOf({ clientAppUrl: 'https://app.example',
    formInbox: 'team@demo.example' }, ctx), []);
});

test('the app button builds for preview and takes the given address', () => {
  assert.equal(linkOf(CLIENT_APP, 'en', ctx), '#client-app-pending');
  assert.equal(linkOf(CLIENT_APP, 'en', { ...ctx,
    clientApp: 'https://app.example' }), 'https://app.example');
});

test('a waiting button lands on a place the page holds', () => {
  const page = '<main><a href="#client-app-pending">Start</a></main>';
  assert.match(withPendingMark(page), /id="client-app-pending" hidden/);
  assert.equal(withPendingMark('<main></main>'), '<main></main>');
});
