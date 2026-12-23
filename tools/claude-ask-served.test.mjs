// A newer release of the asked family is accepted and recorded; another
// family is refused (the provider may upgrade a model without notice).
import test from 'node:test';
import assert from 'node:assert/strict';
import { servedAs } from './lib/claude-ask.mjs';

test('the exact model is accepted', () => {
  assert.equal(servedAs('claude-sonnet-5-5', ['claude-sonnet-5-5']),
    'claude-sonnet-5-5');
});

test('a newer release of the same family is accepted', () => {
  assert.equal(servedAs('claude-sonnet-5-5', ['claude-sonnet-5-6']),
    'claude-sonnet-5-6');
});

test('another family is refused', () => {
  assert.equal(servedAs('claude-sonnet-5-5', ['claude-haiku-5-5']),
    undefined);
  assert.equal(servedAs('claude-opus-5-5', ['claude-sonnet-5-6']),
    undefined);
});
