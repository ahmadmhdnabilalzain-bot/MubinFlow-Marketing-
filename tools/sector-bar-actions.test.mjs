// Every sector guide and reference study is read by an action: the one
// marked `sectorBar`, whose calls open them through the sector-bar door.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { barFiles, opened } from './lib/actions-scan.mjs';

const ROOT = path.resolve(import.meta.dirname, '..');
const DIR = 'skills/taste/library';

test('no sector guide or study is left unread by every action', () => {
  const read = opened(ROOT);
  const guides = fs.readdirSync(path.join(ROOT, DIR, 'sector-bars'))
    .filter((f) => f !== 'index.md').map((f) => `${DIR}/sector-bars/${f}`);
  const studies = barFiles(ROOT).filter((f) => f.includes('/websites/'));
  assert.ok(studies.length >= 53, `studies named: ${studies.length}`);
  assert.deepEqual([...guides, ...studies].filter((f) => !read.has(f)), []);
  const all = fs.readdirSync(path.join(ROOT, DIR, 'websites'))
    .map((f) => `${DIR}/websites/${f}`);
  assert.deepEqual(barFiles(ROOT).filter((f) => f.includes('/websites/')
    && !all.includes(f)), []);
});
