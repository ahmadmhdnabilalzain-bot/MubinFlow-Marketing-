// A talk's question, answer and verdict are the seat's own words: what
// code measured is an event, never a turn (tools/talk-guard.test.mjs).
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { namesOf, saidByCode, treeOf } from './lib/talk-guard.mjs';

const read = (p) => (fs.existsSync(p)
  ? namesOf(treeOf(fs.readFileSync(p, 'utf8'), p), p, () => null) : null);

function codeWords(file) {
  const p = new URL(file, import.meta.url).pathname;
  const tree = treeOf(fs.readFileSync(p, 'utf8'), p);
  return saidByCode(tree, namesOf(tree, p, read)).map(([line]) => line);
}

for (const file of ['approval-run', 'approval-talks', 'picture-judge',
  'website-interaction']) {
  test(`${file}: no turn is written by code`, () => {
    assert.deepEqual(codeWords(`./lib/${file}.mjs`), []);
  });
}
