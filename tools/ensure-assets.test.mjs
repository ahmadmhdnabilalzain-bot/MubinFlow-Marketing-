import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { MARKER, ensure, present } from './ensure-assets.mjs';

const tmp = () => fs.mkdtempSync(path.join(os.tmpdir(), 'assets-'));
const put = (root) => {
  fs.mkdirSync(path.dirname(path.join(root, MARKER)), { recursive: true });
  fs.writeFileSync(path.join(root, MARKER), 'x');
};

test('leaves present assets alone and fetches nothing', () => {
  const root = tmp();
  put(root);
  let called = 0;
  assert.equal(ensure(root, () => { called += 1; }), 'present');
  assert.equal(called, 0);
  assert.equal(present(root), true);
});

test('fetches when absent, and says so', () => {
  const root = tmp();
  const run = () => put(root);
  assert.equal(ensure(root, run), 'fetched');
  assert.equal(ensure(root, () => assert.fail('fetched twice')), 'present');
});

test('says failed when the fetch fails or makes nothing', () => {
  assert.equal(ensure(tmp(), () => { throw new Error('offline'); }),
    'failed');
  assert.equal(ensure(tmp(), () => {}), 'failed');
});
