// After a ruling every changed page is shown to the reviewer, six to an
// ask: a fault on the seventh page is seen, and one failed ask fails it.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { run } from './lib/page-review-testkit.mjs';
import { against, NO, read, rebuild }
  from './lib/page-refused-testkit.mjs';

const PAGES = [1, 2, 3, 4, 5, 6, 7, 8].map((n) => `p${n}.html`);

/** The ruled site with eight new pages; `bad` names the faulted one. */
async function eightPages(bad) {
  const { file } = await against();
  rebuild(file, 8);
  const dir = path.join(path.dirname(file), 'build8');
  for (const p of PAGES) {
    fs.writeFileSync(path.join(dir, p), '<meta charset="utf-8">'
      + `<h1>Page ${p}</h1><p>Words of ${p}.</p>`);
  }
  const asks = [];
  const seats = { door: async (q) => {
    if (q.step !== 'met') return NO.door(q);
    const shown = q.files.map((f) => f.name);
    asks.push(shown);
    const met = !shown.some((n) => bad && n.includes(bad));
    return { costUsd: 0, model: 'judge-test',
      text: JSON.stringify({ met, words: met ? 'Right.' : 'Page 7.' }) };
  } };
  return { file, seats, asks };
}

const pagesIn = (names) => new Set(names.map((n) => /(p\d\.html)/.exec(n)?.[1])
  .filter(Boolean));

test('eight changed pages, the fault on the seventh: not passed', async () => {
  const { file, seats, asks } = await eightPages('p7.html');
  const { done } = await run(file, 9, seats);
  assert.equal(done.ok, false, JSON.stringify(done));
  assert.ok(pagesIn(asks.flat()).has('p7.html'), asks.flat().join());
  assert.equal(read(file).pageReviews.at(-1).outcome, 'fail');
});

test('eight changed pages, all right: every one was shown', async () => {
  const { file, seats, asks } = await eightPages(null);
  const { done } = await run(file, 9, seats);
  assert.deepEqual(done, { ok: true });
  assert.deepEqual([...pagesIn(asks.flat())].sort(), PAGES);
  for (const shown of asks) {
    const views = new Set(shown.map((n) => /[\w.]+@\w+/.exec(n)?.[0])
      .filter(Boolean));
    assert.ok(views.size <= 6, [...views].join());
  }
});
