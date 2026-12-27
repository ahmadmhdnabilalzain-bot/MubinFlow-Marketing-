// Every part of a page that opens is shown; past what can be shown, the
// build cannot be told, and nothing passes on it.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { seenOf } from './lib/page-seen.mjs';

function page(parts) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'parts-'));
  const list = Array.from({ length: parts }, (_, i) =>
    `<details><summary>Q${i}</summary><p>Answer ${i}</p></details>`);
  fs.writeFileSync(path.join(dir, 'index.html'),
    `<meta charset="utf-8"><h1>Questions</h1>${list.join('')}`);
  return dir;
}

test('seventeen openings: each one is shown', async () => {
  const got = await seenOf(page(17));
  assert.equal(got.views['index.html@1440'].states.filter((s) =>
    s.name.startsWith('open ')).length, 17, got.cannot);
});

test('more openings than can be shown: cannot say', async () => {
  const got = await seenOf(page(201));
  assert.match(got.cannot ?? '', /more parts that open or react/);
});

test('two cards of one kind: each hover is shown', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'cards-'));
  fs.writeFileSync(path.join(dir, 'index.html'), '<meta charset="utf-8">'
    + '<style>.c span{display:none}.c:hover span{display:block}</style>'
    + '<h1>Offers</h1><div class="c">One<span>First words</span></div>'
    + '<div class="c">Two<span>Second words</span></div>');
  const got = await seenOf(dir);
  const hovers = got.views['index.html@1440'].states.filter((s) =>
    s.name.startsWith('hover '));
  assert.equal(hovers.length, 2, got.cannot);
});
