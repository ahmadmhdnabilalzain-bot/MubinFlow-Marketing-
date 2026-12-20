// LEDGER 4nj: the rows the 2026-12-20 unit built tools and packs for
// name them as holders, the files exist and say it (the matrix check
// of seo-rivals.test.mjs reads each needle), and the gaps still open
// are exactly the ones no code can close.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)),
  '..');
const matrix = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'org/seo-matrix.json'), 'utf8'));
const row = (id) => matrix.rows.find((r) => r.id === id);
const holds = (id, p) => assert.ok(row(id).ours.some((h) => h.path === p),
  `${id} names ${p}`);

test('4nj: technical rows name the built-site checkers', () => {
  holds('technical-audit', 'tools/lib/site-basics.mjs');
  holds('hreflang-pairs', 'tools/lib/site-basics.mjs');
  holds('core-web-vitals', 'tools/lib/site-vitals.mjs');
  holds('own-site-health', 'tools/lib/site-basics.mjs');
  holds('own-site-health', 'tools/lib/site-vitals.mjs');
});

test('4nj: proof rows name the evidence pack files and checkers', () => {
  const d = 'skills/seo-specialist/library/d21/';
  holds('proof-case-studies', `${d}case-study-evidence.md`);
  holds('proof-case-studies', `${d}case-study-template.md`);
  holds('proof-case-studies', 'tools/lib/case-study.mjs');
  holds('proof-reviews-awards', `${d}reviews-capture-display.md`);
  holds('proof-reviews-awards', 'tools/lib/proof-wall.mjs');
  holds('reviews', `${d}reviews-capture-display.md`);
});

test('4nj: the gaps left are only those needing an owner or the lead',
  () => {
    const open = matrix.gaps.filter((g) => g.status === 'open')
      .map((g) => g.id).sort();
    assert.deepEqual(open, ['g-case-studies',
      'g-engines-live', 'g-own-site', 'g-reviews-awards',
      'g-visual-ux-landing', 'g-visual-web-build'].sort());
  });

test('4nj: a held row keeps no gap that says nothing was built', () => {
  for (const g of matrix.gaps) {
    if (['g-case-studies', 'g-reviews-awards', 'g-own-site']
      .includes(g.id)) {
      assert.match([].concat(g.reason).join(' '), /built/, g.id);
    }
  }
});
