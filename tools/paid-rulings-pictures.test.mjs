// What each kind of failure does, on the pictures roads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rulingCases } from './lib/paid-rulings-testkit.mjs';

rulingCases('picture');
rulingCases('logo');
rulingCases('model3d');

test('a job is let go only after its piece is filed', () => {
  for (const f of ['logo-symbol-ports', 'people-render']) {
    const code = fs.readFileSync(
      new URL(`./lib/${f}.mjs`, import.meta.url), 'utf8');
    assert.doesNotMatch(code, /keptThenLetGo\(|\.stored\?\.\(\)/, f);
  }
});
