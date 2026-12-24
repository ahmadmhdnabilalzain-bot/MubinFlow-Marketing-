// No client can order a priced change to a paid order: more work is a new
// order. A change-order price that no road reaches must not come back.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { test } from 'node:test';

const ROOT = path.resolve(import.meta.dirname, '..');
const NAMES = /marketingChangeOrder|proposal-change/u;

const sources = () => fs.readdirSync(path.join(ROOT, 'packages'))
  .flatMap((p) => {
    const dir = path.join(ROOT, 'packages', p, 'src');
    if (!fs.existsSync(dir)) return [];
    return fs.readdirSync(dir, { recursive: true })
      .filter((f) => /\.(ts|mjs|js)$/u.test(f))
      .map((f) => path.join(dir, f));
  });

test('no package source holds a change-order price', () => {
  const files = sources();
  assert.ok(files.length > 100, 'the sources were found');
  const hits = files.filter((f) => NAMES.test(f)
    || NAMES.test(fs.readFileSync(f, 'utf8')));
  assert.deepEqual(hits.map((f) => path.relative(ROOT, f)), []);
});
