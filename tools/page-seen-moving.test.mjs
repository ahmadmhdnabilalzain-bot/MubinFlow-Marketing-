// Pages that move by themselves, looked at four views at once: a view that
// moved under load is looked at again alone, so none is held for nothing;
// one that really changes between takes still cannot be told.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { seenOf } from './lib/page-seen.mjs';
import { build, png } from './lib/page-seen-testkit.mjs';

const head = '<!doctype html><meta charset="utf-8">';
const ANIMATED = `${head}<style>@keyframes s{from{transform:rotate(0)}`
  + 'to{transform:rotate(360deg)}}@keyframes c{50%{color:red}}'
  + '.spin{width:200px;height:200px;background:conic-gradient(red,blue);'
  + 'animation:s 1.3s linear infinite}h1{animation:c .7s infinite}</style>'
  + '<h1>Moving</h1>' + '<div class="spin"></div>'.repeat(6);
const CANVAS = `${head}<h1>Drawing</h1><canvas width="900" height="600">`
  + '</canvas><script>const g = document.querySelector("canvas")'
  + '.getContext("2d"); const draw = (t) => { g.clearRect(0, 0, 900, 600);'
  + ' for (let i = 0; i < 400; i += 1) { g.fillStyle = `hsl(${(t / 9 + i)'
  + ' % 360},70%,50%)`; g.fillRect((i * 37 + t / 7) % 900,'
  + ' (i * 53) % 600, 12, 12); } requestAnimationFrame(draw); };'
  + ' requestAnimationFrame(draw);</script>';
export const PAGES = () => build({ 'index.html': null, 'about.html': null,
  'ar/index.html': ANIMATED, 'ar/about.html': CANVAS,
  'p.png': png(1, 2, 3) });

test('twenty reads of moving pages hold none', async () => {
  const held = [];
  const marks = new Set();
  for (let n = 0; n < 20; n += 1) {
    const got = await seenOf(PAGES());
    if (got.cannot) held.push(got.cannot);
    else marks.add(got.mark);
  }
  assert.deepEqual(held, []);
  assert.equal(marks.size, 1);
});

test('a page that changes between takes still cannot be told', async () => {
  const got = await seenOf(build({ 'index.html': `${head}<p id="t"></p>`
    + '<script>t.textContent = crypto.randomUUID();</script>' }));
  assert.match(got.cannot ?? '', /two takes/);
});

/** A look whose view `ar/index.html@390` comes out wrong `times` times. */
const disturbed = (times) => {
  let left = times;
  const calls = [];
  const taking = async (take, at, name, size) => {
    const got = await take(at, name, size);
    const key = `${name}@${size.name ?? size.width}`;
    calls.push(key);
    if (key !== 'ar/index.html@390' || left <= 0) return got;
    left -= 1;
    return { ...got, picture: `${got.picture}${left}` };
  };
  return { taking, calls };
};

test('a view that moved under load is looked at again, alone', async () => {
  const d = disturbed(1);
  const got = await seenOf(PAGES(), { taking: d.taking });
  assert.ok(got.mark, got.cannot);
  assert.equal(d.calls.filter((k) => k === 'ar/index.html@390').length, 4);
  // the second look is its own pair of takes: nothing of the first stays
  assert.equal(got.mark, (await seenOf(PAGES())).mark);
});

test('a view that still differs alone cannot be told', async () => {
  const got = await seenOf(PAGES(), { taking: disturbed(9).taking });
  assert.match(got.cannot ?? '', /two takes.*ar\/index\.html@390/);
});
