// A runner that lends a job its lease can also renew it (first real
// social post, 22 December): twenty stand-ins lacked the renewal, so any
// run longer than a third of a lease crashed, and no short test saw it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true })
  .flatMap((e) => (e.name === 'node_modules' ? []
    : e.isDirectory() ? walk(path.join(dir, e.name))
      : [path.join(dir, e.name)]));

test('every open lease in a tool can be renewed', () => {
  const lacks = walk('tools').filter((f) => /\.mjs$/.test(f)
    && !f.endsWith('run-lease-whole.test.mjs')).filter((f) => {
    const text = fs.readFileSync(f, 'utf8');
    return /acquireRunLease:/.test(text) && !/renewRunLease:/.test(text);
  });
  assert.deepEqual(lacks, []);
});
