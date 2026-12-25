// The font cache is shared by every process of a test run. A font written
// in place was read half-written by a neighbour, the block it shapes was
// refused and the page came back with no HTML (web-fix-site, red on CI).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { register } from 'tsx/esm/api';

register();
const { writeWhole } = await import('../packages/vector-kit/src/fonts.ts');

test('a cache file is swapped whole, never rewritten in place', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'font-cache-'));
  const file = path.join(dir, 'face.ttf');
  const held = path.join(dir, 'held');
  fs.writeFileSync(file, 'old whole file');
  // a second name for the same bytes: what a reader of them still sees
  fs.linkSync(file, held);
  writeWhole(file, 'new whole file');
  assert.equal(fs.readFileSync(file, 'utf8'), 'new whole file');
  assert.equal(fs.readFileSync(held, 'utf8'), 'old whole file');
  assert.deepEqual(fs.readdirSync(dir).sort(), ['face.ttf', 'held']);
});
