// What each kind of failure does, on the pictures roads.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { rulingCases } from './lib/paid-rulings-testkit.mjs';

rulingCases('picture');
rulingCases('logo');
rulingCases('model3d');

const LET_GO_EARLY = /keptThenLetGo\(|\.stored\?\.\(\)/;
/** The makers, as `text` reads them, that let a job go themselves. */
const earlyIn = (text) => ['logo-symbol-ports', 'people-render']
  .filter((f) => LET_GO_EARLY.test(text(f)));

test('a job is let go only after its piece is filed', () => {
  assert.deepEqual(earlyIn((f) => (f === 'people-render'
    ? 'await got.stored?.();' : 'keptThenLetGo(got)')),
  ['logo-symbol-ports', 'people-render']);
  assert.deepEqual(earlyIn((f) => fs.readFileSync(
    new URL(`./lib/${f}.mjs`, import.meta.url), 'utf8')), []);
});
