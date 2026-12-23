import { test } from 'node:test';
import assert from 'node:assert/strict';
import { checkAll } from './check-url-design.mjs';

test('a broken escape is a finding, and the other URLs are read', () => {
  const found = checkAll(['https://x.ae/%E0%A4%A', 'https://x.ae/a_b']);
  assert.ok(found.some((f) => /broken percent/.test(f.rule)));
  assert.ok(found.some((f) => f.rule === 'underscore in path'));
});
