// A step held because a seat gave no answer asks again by itself. Every
// place that files a held row without the order's clock is listed with its
// count; a new one fails here until it takes the clock (a silent seat's by
// lib/silent-row.mjs) or is listed.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { treeOf } from './lib/talk-guard.mjs';

const ROOT = new URL('..', import.meta.url).pathname;
const FILES = /^(tellHeld|gateRow|fileHeld|fileHeldIn)$/;
const SKIP = /\.test\.|testkit|standin|probe/;

/** How many rows `code` files with no word of a clock. */
function unclocked(code, file) {
  let n = 0;
  const walk = (node) => {
    const name = node.callee?.name ?? node.callee?.property?.name ?? '';
    if (node.type === 'CallExpression' && FILES.test(name)) {
      const said = code.slice(node.start, node.end);
      if (!/\b(clock|silentRow)\b/.test(said)) n += 1;
    }
    for (const c of Object.values(node).flat()) {
      if (typeof c?.type === 'string') walk(c);
    }
  };
  walk(treeOf(code, file));
  return n;
}

const sources = (dir) => fs.readdirSync(path.join(ROOT, dir),
  { recursive: true }).map(String).filter((f) => /\.mjs$/.test(f)
  && !SKIP.test(f) && !f.includes('node_modules'))
  .map((f) => `${dir}/${f}`);

test('a planted row with no clock is counted', () => {
  assert.equal(unclocked('tellHeld(dir, m, why, job); gateRow({ clock: '
    + 'true }); fileHeld(f, silentRow(r));', 'x.mjs'), 1);
});

test('every held row without a clock is one that is listed', () => {
  const found = Object.fromEntries(sources('tools').sort().map((f) => [f,
    unclocked(fs.readFileSync(path.join(ROOT, f), 'utf8'), f)])
    .filter(([, n]) => n > 0));
  const listed = JSON.parse(fs.readFileSync(path.join(ROOT,
    'tools/fixtures/rows-without-clock.json'), 'utf8')).files;
  assert.deepEqual(found, listed);
});
