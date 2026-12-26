// The owner's noes are checked on every version, main included.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

test('CI runs the owner-noes check as a job of its own', () => {
  const ci = fs.readFileSync(new URL('../.github/workflows/check.yml',
    import.meta.url), 'utf8');
  assert.match(ci, /^ {2}noes:\n(?: {4}.*\n)*? {6}- run: npm run noes$/m);
});
