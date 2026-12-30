// A first build: every page is new, so the reviewer is shown every page,
// not only what the walk that is scored goes through.
import './lib/open-hold-for-tests.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { order, run } from './lib/page-review-testkit.mjs';

const PAGES = [1, 2, 3, 4, 5, 6, 7].map((n) => `p${n}.html`);

/** A first build of eight pages; `bad` names the faulted one. */
function eight(bad) {
  const file = order();
  for (const p of PAGES) {
    fs.writeFileSync(path.join(path.dirname(file), 'build', p),
      `<meta charset="utf-8"><h1>Page ${p}</h1><p>Words of ${p}.</p>`);
  }
  const asked = [];
  const seats = { pages: async (q) => {
    const shown = q.files.map((f) => f.name);
    asked.push(...shown);
    const met = !shown.some((n) => bad && n.includes(bad));
    return { costUsd: 0, model: 'judge-test',
      text: JSON.stringify({ met, words: met ? 'Right.' : 'Page 7.' }) };
  } };
  return { file, seats, asked };
}

const shownPages = (names) => [...new Set(names.map(
  (n) => /(p\d\.html)/.exec(n)?.[1]).filter(Boolean))].sort();

test('first build, the fault on page 7 of 8: not passed', async () => {
  const { file, seats, asked } = eight('p6.html');
  const { done, order: o } = await run(file, 9, seats);
  assert.equal(done.ok, false, JSON.stringify(done));
  assert.ok(shownPages(asked).includes('p6.html'), asked.join());
  assert.equal(o.visualFloor.at(-1).outcome, 'fail');
});

test('two pages that look the same: one picture, both places named',
  async () => {
    const { file, seats, asked } = eight(null);
    const dir = path.join(path.dirname(file), 'build');
    const same = '<meta charset="utf-8"><h1>Terms</h1><p>The same.</p>';
    for (const p of ['a.html', 'b.html']) {
      fs.writeFileSync(path.join(dir, p), same);
    }
    await run(file, 9, seats);
    const wide = asked.filter((n) => /[ab]\.html@1440/.test(n));
    assert.equal(wide.length, 1, wide.join(' / '));
    assert.match(wide[0], /a\.html@1440.*also .*b\.html@1440/);
    assert.ok(asked.some((n) => n.includes('p7.html@1440')));
  });

test('first build, all right: every page was shown, then passed', async () => {
  const { file, seats, asked } = eight(null);
  const { done } = await run(file, 9, seats);
  assert.deepEqual(done, { ok: true });
  assert.deepEqual(shownPages(asked), PAGES);
});
