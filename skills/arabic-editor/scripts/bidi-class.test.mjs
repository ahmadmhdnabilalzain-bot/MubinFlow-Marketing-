import { test } from 'node:test';
import assert from 'node:assert/strict';
import { classOf, classes } from './bidi-class.mjs';

test('query sign and semicolon are AL, comma CS, percent ET', () => {
  assert.equal(classOf('؟'), 'AL');
  assert.equal(classOf('؛'), 'AL');
  assert.equal(classOf('،'), 'CS');
  assert.equal(classOf('٪'), 'ET');
});

test('digits and an unlisted character', () => {
  assert.equal(classOf('7'), 'EN');
  assert.equal(classOf('٧'), 'AN');
  assert.equal(classOf('۷'), 'EN');
  assert.equal(classOf('中'), 'unknown');
  assert.deepEqual(classes('A1').map((c) => c.cls), ['L', 'EN']);
});
