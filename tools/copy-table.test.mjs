// A comparison in a page's words builds as a real table, never as raw
// "|" marks; and a reviewer's words reach the page they are about.
import { LIVE } from './lib/website-order.mjs';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { test } from 'node:test';
import { tableFaults } from './lib/copy-table.mjs';
import { asksByPage } from './lib/copy-pages-command.mjs';

const good = '# H\n\n## Why\n\nWords.\n\n- Task | Other | Ours\n'
  + '- Records | apart | one\n- Work | by hand | once\n';
const short = '# H\n\n## Why\n\n- Task | Other | Ours\n';

test('lines that make no table are a fault', () => {
  assert.deepEqual(tableFaults(good), []);
  assert.equal(tableFaults(short).length, 1);
});

test('the filed pages build their comparisons as tables', () => {
  const { pages } = JSON.parse(fs.readFileSync(
    `${LIVE}/docs/website-copy-pages.json`, 'utf8'));
  assert.equal(pages.length, 3);
  for (const p of pages) assert.deepEqual(tableFaults(p.en.english), []);
});

test('each page is given its own asks', () => {
  const asks = asksByPage('## A\nfix a\n\n## B\nfix b\n', ['A', 'B']);
  assert.equal(asks.B, 'fix b');
  assert.equal(asksByPage('only this', ['A']).A, 'only this');
  assert.throws(() => asksByPage('only this', ['A', 'B']), /## /);
  assert.throws(() => asksByPage('## A\nx', ['A', 'B']), /B/);
});
