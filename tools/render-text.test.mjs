import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseArgs } from './render-text.mjs';

test('parseArgs finds the url and the wait', () => {
  const r = parseArgs(['https://example.com/a', '--wait', '500']);
  assert.deepEqual(r, { url: 'https://example.com/a', wait: 500 });
});

test('parseArgs defaults the wait and needs a url', () => {
  assert.equal(parseArgs(['x']).url, undefined);
  assert.equal(parseArgs(['https://e.com']).wait, 2000);
});
