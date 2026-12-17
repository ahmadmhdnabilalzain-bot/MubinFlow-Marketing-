// The Interactions API call (Nano Banana 3 through the relay) is paid
// and metered: it was once missed because its path ends in
// /interactions, not :generateContent. Found 2026-12-17 while making
// the card pictures; this holds it.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isPaid, modelOf, readRequest } from './lib/usage-meter.mjs';

const URL = 'https://mf-gemini-relay.mubinflow.workers.dev/'
  + 'generativelanguage.googleapis.com/v1beta/interactions';

test('an Interactions call through the relay is paid, with its model', () => {
  const r = readRequest(URL, 'POST', JSON.stringify(
    { model: 'gemini-nano-banana-3', input: [] }));
  assert.equal(r.provider, 'google');
  assert.equal(isPaid(r), true);
  assert.equal(modelOf(r), 'gemini-nano-banana-3');
});

test('a read of the model list stays free', () => {
  const r = readRequest(URL.replace('/interactions', '/models'), 'GET');
  assert.equal(isPaid(r), false);
});

test('a generateContent call is still paid, its model from the path', () => {
  const r = readRequest('https://generativelanguage.googleapis.com/v1beta/'
    + 'models/gemini-4-neon:generateContent', 'POST', '{}');
  assert.equal(isPaid(r), true);
  assert.equal(modelOf(r), 'gemini-4-neon');
});
