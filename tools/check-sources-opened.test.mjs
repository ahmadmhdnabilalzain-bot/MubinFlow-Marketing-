// A claim stands on a page that was opened: the planted breaks.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { check, isUnopened } from './check-sources-opened.mjs';

function pack(entry, page) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'opened-'));
  const dir = path.join(root, 'skills', 'p');
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, 'sources.md'), `# Sources\n\n${entry}\n`);
  fs.writeFileSync(path.join(dir, 'uae.md'), page);
  return root;
}

const summary = '## S1\n- title: x\n- supports: (read as a search '
  + 'summary; page not opened) a permit fee';
const marked = '## S1\n- title: x\n- supports: nothing confirmed: a '
  + 'fee';
const open = '## S1\n- title: x\n- supports: a fee';

test('a fact on an unopened source fails', () => {
  for (const entry of [summary, marked]) {
    const found = check(pack(entry, '- The permit costs AED 5 [S1].\n'));
    assert.deepEqual(found, ['skills/p/uae.md: S1']);
  }
});

test('a line tagged unverified in the same item passes', () => {
  const page = '- A fee of AED 5 is reported [S1]\n  [unverified].\n';
  assert.deepEqual(check(pack(summary, page)), []);
});

test('a tag on a neighbouring item does not cover the claim', () => {
  const page = '- Something [unverified].\n- The fee is AED 5 [S1].\n';
  assert.equal(check(pack(summary, page)).length, 1);
});

test('an opened source passes', () => {
  assert.deepEqual(check(pack(open, 'The fee is AED 5 [S1].\n')), []);
});

test('the real packs state no fact on an unopened source', () => {
  assert.deepEqual(check(), []);
});
