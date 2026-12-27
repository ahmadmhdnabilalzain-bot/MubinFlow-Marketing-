// Views looked at side by side never mix their pictures: each view's print
// is the one it has when looked at alone, on three pages, three times.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf } from './lib/page-seen.mjs';
import { build, png } from './lib/page-seen-testkit.mjs';

const page = (n, colour) => '<!doctype html><meta charset="utf-8"><style>'
  + `body{background:${colour}}button:hover{color:red}</style><h1>Page ${n}`
  + `</h1><img src="p${n}.png" alt="p${n}"><details><summary>More</summary>`
  + `<p>Inside ${n}</p></details><button>Go ${n}</button>`;
const THREE = () => build({ 'index.html': page(1, '#fee'),
  'about.html': page(2, '#efe'), 'ar/index.html': null,
  'more.html': page(3, '#eef'), 'p1.png': png(200, 0, 0),
  'p2.png': png(0, 200, 0), 'p3.png': png(0, 0, 200) });
const prints = (look) => Object.fromEntries(Object.entries(look.views)
  .map(([k, v]) => [k, [v.words, v.picture]]));

test('four at once give each view the print it has alone', async () => {
  const alone = await seenOf(THREE(), { lanes: 1 });
  assert.ok(alone.mark, alone.cannot);
  assert.equal(new Set(Object.values(prints(alone)).map((p) => p[1])).size,
    12, 'the views are all different');
  for (let n = 0; n < 3; n += 1) {
    const side = await seenOf(THREE(), { lanes: 4 });
    assert.deepEqual(prints(side), prints(alone), side.cannot);
  }
});
